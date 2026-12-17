# Sanad handoff note

Shared by the project thread "Build Sanad phase 2 tasks" and the owner's main chat. Whoever takes over reads this
first; whoever changes anything updates it (and pushes it to main) right away, and before a Claude limit hits.

Last updated: 2026-12-17 03:58 UTC by "Build Sanad phase 3 tasks" (now the only orchestrator: app tasks AND lessons; took over the lock from "Build Sanad phase 2 tasks", which has stopped).

## Where things stand
- 17 Dec 03:50 UTC owner: the workflow moved to this PUBLIC repo (Actions minutes ran out on the private agent-workflow, now a backup: do not push there). Commit as "sanad-bot" <sanad-bot@users.noreply.github.com>; keep the owner's email, Windows user name and PC name out of this repo. Task 15 was reset (round 1 lives only in the old repo) and starts from scratch once the owner confirms Actions secrets OPENCODE_API_KEY and TAVILY_API_KEY are set here (cloud sessions cannot read the secrets list). Lines below about task 15 running are history.
- 17 Dec 04:00 UTC: owner added OPENCODE_API_KEY only. TAVILY_API_KEY is optional (only the lesson tester uses it for web search; without it, it opens known pages only). Task 15 round 1 started from scratch on GitHub (cd63fb2). Wake-ups come from PR #1.
- 16 Dec 15:28 UTC owner: WORKER_TIMEOUT raised 45m -> 90m on main (64433f7). Task 15: first two runs hit 45m (max effort is slow); restart 2 was re-started at 15:33 with TIMEOUT=90m (start commit e269d5c on cloud/sanad/15-workspace/r1-a1/start), building on the partial work.
- 16 Dec 13:58 UTC: owner said start task 15 (counts as passing checkpoint B for now; owner has not tried the app yet). **15-workspace round 1 running on GitHub** (DeepSeek Flash + senior tester). Every other phase 3 task waits until 15 is done AND the owner says go.
- **CHECKPOINT B REACHED.** 20 of 64 tasks approved (see STATUS.md). Phase 2 app tasks approved: 10, 12, 13, 14, 60, 61, 62, 63. Do not start new app tasks until the owner says go (owner tries the app first).
- 14-guide-engine: approved at round 4 after 3 Opus fixer rounds (round 1 = 3 DeepSeek Flash attempts, all failed). Final-review list in its round-4 REVIEW.md (incl. "افصل الكهرباء قبل لمس الأسلاك" now removed from professional_only guides, safe side).
- 63-lesson-editor: round 1 (DeepSeek Flash, 3 attempts) failed 10 senior tests; review CHANGES REQUIRED (6 items, one safety-text); Opus fixer 9eaf177 = round 2; fresh review APPROVED (869 unit tests, full e2e 83 passed, only task 10's known flake). Final-review list in its round-2 REVIEW.md (malformed drafts can break the edit page; top-level title string ignored).
- Lessons (owner 16 Dec 17:44 UTC: "One session for both"; this session owns them now, the "Add pictures to Sanad lessons" thread stopped): 30 and 32 approved. Left: 31, 33-58 and 65-lesson-picture-slots (adds picture slots to the lessons of 30 and 32), 28 tasks. Nothing running. All need Gemini on the owner's PC (offline since 16 Dec 14:00 UTC). When the PC is on: two lanes of `bash scripts/wf.sh auto sanad <task>` on the PC; launch fields first (34, 36, 38, then the others; 31, 33 and 65 can start now). Gemini writes -> DeepSeek report-only tester + checks on GitHub (templates/LESSON-TESTER-RULES.md, projects/sanad/TESTER-SOURCES.md) -> cloud review (lesson branch of cloud-review.sh) -> Opus fixer if needed. Tavily search key: owner has not decided.
- 64-lesson-pictures: paid AI picture run (~2,700 pictures, rough $60-150), waits for the owner's OK (tasks/64-lesson-pictures/WAITS-FOR-OWNER); also depends on 16.

## Starting or taking over a session (owner, 16 Dec 17:40 UTC)
1. Read `STATUS.md` first: its "Now" part says what is running or waiting, what can start, and who holds the orchestrator lock. Then this note.
2. Take the lock in a fresh clone on main: `bash scripts/wf.sh orchestrator sanad take --name "<session title>"`. It refuses if another session holds it. The owner's main chat takes over with `--force` when the holder is out of Claude usage (or after 3 hours with no sign of life).
3. After each step: `wf.sh orchestrator sanad beat --name "<title>"` and update this note. When handing over: `release`.
4. One fresh session per task or checkpoint. The Opus fixer runs at most 3 times per task (MAX_FIXES); then STATUS.md shows "OWNER DECIDES".
5. Wake-ups come from the review queue, draft PR #1. A new session must subscribe to it.

## How the work runs (no PC needed)
- Records live on GitHub main. `.github/workflows/records.yml` runs `wf.sh gh-records sanad` when a round ends, when a review or fix is pushed to `cloud/sanad/<task>/rN/review|fix`, or by hand (Actions > Records > Run workflow; "start" = tasks to start, "model" = OpenCode model).
  Start a task from a cloud session: `gh api -X POST repos/Dejavo-666/sanad_project/actions/workflows/records.yml/dispatches -f ref=main -f 'inputs[project]=sanad' -f 'inputs[start]=<task>' -f 'inputs[model]=opencode-go/deepseek-v4.1-flash'`
- Review queue: draft PR #1 (never merge). The Records workflow comments there "Review due", "Fix due", approvals and problems. The project thread follows it.
- Automatic loop on GitHub: DeepSeek V4.1 Flash worker + DeepSeek senior tester (effort max via OPENCODE_VARIANTS), up to 3 attempts and 3 restarts; then one stronger-model attempt (OPENCODE_ESCALATE_MODEL, set to opencode-go/grok-4.7 by the main chat on 16 Dec ~04:06 UTC; DeepSeek V4 Pro needs "allow China-hosted models"), then the review.
- After a review a task never goes back to a worker (owner, 15 Dec 22:16 UTC): the reviewer fixes small things; otherwise CHANGES REQUIRED with numbered instructions, the Opus 5.5 fixer (supervisor agent, high effort) pushes one commit to `cloud/sanad/<task>/rN/fix` (parent = task branch tip), gh-records records it as a new round, a fresh review checks it. An overlap with main after approval: the fixer pushes a merge commit of main into the task branch to rN/fix.
- How to do a review or fix: a `supervisor` agent in a fresh clone under /tmp, following `projects/sanad/tasks/<task>/round-N/REVIEW-REQUEST.md`; it pushes only REVIEW.md (or the fix commit). Node 24, Chromium /opt/pw-browsers/chromium (temporary playwright config, port 3100, --retries=2). Reviews and fixes run as separate background agents so the thread stays free.
- Known: task 10's identification e2e steps are flaky on main (needs a follow-up task). Task 10's 22 senior tests fail only on bases older than 10's approval.

## Owner decisions and settings (newest first)
- 17 Dec 07:13 UTC (owner, via main chat): "Add the final fresh pass". Flow per round: attempt 1 builds everything, tester writes a full set; fix attempts fix and test only the listed problems (GitHub runs every check); NEW: once a fix attempt passes, one fresh tester pass over the whole task (start branch cloud/<p>/<t>/rN-aMf/start, WORKER=done, PHASE=fresh; new tests in fresh-*.test.ts aimed at what nothing covers, e.g. a print view); if it finds gaps, one quick fix attempt (PHASE=afterfresh), then the review whatever its result. A first attempt that passes goes straight to review (its tester just did a full pass). Applies to rounds started after task 15's round 1.
- 17 Dec 06:33 UTC (owner, via main chat): "Skip the 2 picture tests". Two tests fail on main because lessons 30/32 have no picture slots yet (task 65 adds them): tests/unit/academy/content.test.ts "checks every starter lesson and the starting outlines" and tests/unit/senior/62-lesson-media/starter-lessons.test.ts "has 2 to 4 picture slots in every starter lesson file". They are listed in projects/sanad/KNOWN-FAILURES.md; the checks (run_checks, wf-check) do not count a failure of exactly those tests, and the review prompt says so. The product's tests are unchanged (no skip in code). When 65 is approved, delete those two lines. Task 15 round 1 (attempts 2+) still runs on its start commit's scripts, so its own loop still counts them; its review will not.
- 17 Dec 04:35 UTC (owner, via main chat): faster fix rounds, for rounds started after task 15's round 1 (that round keeps the scripts of its own start commit). In the GitHub loop, attempt 2+ gets a short hand-off note (.handoff/FIX-NOTE.md, inside the prompt): the task's goal, files changed so far, every problem as one line with where it is and its exact error (F = check failure, from the new "Every failure, one per line" part of PRECHECK.md; T = tester finding), and "fix only these". The worker tests only its fixes with a quick wf-check (test files listed in .handoff/QUICK-TESTS.txt: typecheck, lint and those tests, no build); installed libraries are reused when package-lock.json is unchanged. The tester uses templates/TESTER-FIX-RULES.md: reuse its tests, add tests only for what the fix changed, short FINDINGS. GitHub's checks job still runs every check once per attempt (no model time). Lesson send-backs: Gemini fixes only the listed problems; the lesson tester checks those first. Opus fixer: fix only REVIEW.md's items and test only the fixes; the fresh review runs everything.
- 16 Dec 17:40 UTC: one orchestrator (lock), fresh session per task, short "Now" status, MAX_FIXES=3 (f5ecf68). Main chat may take over when limits run out and may check status.
- 16 Dec 16:00 UTC: log OpenCode tokens (+ cost if reported) per run; totals per task in USAGE.md (70038b0). Starts with rounds started after 16:10 UTC.
- 16 Dec 15:28 UTC: worker time limit 90 minutes (64433f7).
- 16 Dec: reviews by a separate reviewer session/agent, not the coordinator itself. This handoff note.
- 16 Dec: DeepSeek worker and tester at max effort; stronger 4th attempt (now Grok 4.7).
- 15 Dec 22:16 UTC: Opus fixer instead of worker rounds after any review (tasks and lessons).
- 15 Dec: records on GitHub, PC may be closed; no Claude waiting/polling (GitHub wakes the thread).
- 15 Dec: lessons paused; start 63 before B (owner asked 23:45 UTC); task 12 edge cases fixed at owner's request.
- 15 Dec: task 13: reviewer/fixer fixes safety gaps (owner chose twice).

## Next steps
1. Wait for the owner at checkpoint B. Next wave after B (plan): 15; then 16+18; 17+19; 20; checkpoint C.
2. Open follow-ups to plan: task 10 flaky identification e2e; final-review lists in each task's last REVIEW.md.
3. Lessons resumed (owner, 16 Dec): waiting for the PC to be online for Gemini; then run them as above (this session orchestrates them).
