# Opus helpers for reviews: when to start them and what their brief says

The owner's choice of 21 December 2026 ("Set up 1 and 3", after the cost breakdown of that day). Each step of a Claude
Duet helper re-sends its whole conversation (at least about 240,000 tokens), so what a helper costs depends mostly on
how many steps it takes and how long it stays alive. Measured: a lesson set review took 120 to 145 steps (about $19);
an app-task helper that lived through the whole GitHub loop cost $26 to $56, and kept waking (and paying) on GitHub
notices after its work was done. These rules apply from the next items: task 25's review and any lesson review
already running keep going as they are.

**Effort (owner, 22 Dec 2026 03:31 UTC: "Make it high here and for the reviews"):** Opus review and fix helpers run at effort **high**.

**Model (owner, 22 Dec 2026 04:50 UTC, "Yes, do that"):** from task 26 on, every Opus review, the fixes made in it and the lean re-review run on **Opus 5.6** (`claude-opus-5-6`), at effort high. `SUPERVISOR_MODEL` in workflow.conf and the supervisor agent file say so.

**Every Claude step goes in the cost log (owner, 22 Dec 2026 04:56 UTC: "every usage should be in the log"):** not only
reviews and fixes, but also the project chat, sharpening a brief, starting a task, the orchestrator thread's own work, lean re-reviews,
lesson reviews and workflow changes. At the end of each step (or once per hour for a long one), add one line:

    bash scripts/wf.sh cost sanad add <task or _workflow> <round or 0> "<role>" <model> <tokens_in> <tokens_out> "<who paid: Duet credit / Claude plan>" <minutes> "<result>" "" <cached input>

then commit and push `projects/sanad/CLAUDE-RUNS.csv` with the next records (pull first). Roles: "brief sharpening",
"task starter", "orchestrator", "Opus reviewer", "Opus fixer", "lean re-review", "lesson review", "workflow change".
Count tokens from the session's real usage, which includes the whole conversation re-sent at every step: a helper
started with the Agent tool reports its own total in its result. For a cloud session or thread, the `get_session` tool
(claude-code-remote) gives a running total under `external_metadata.usage`: tokens in = input + cache_read +
cache_write, cached input = cache_read. It updates when a turn ends and is not split by model or task, so log the
difference since the last row. Always give the cached input: without it the dollar figure can be several times wrong.

**Split by activity (owner, 22 Dec 2026 12:24 UTC: "split it when you can", to see where the usage goes).** A
conversation logs itself in parts with the meter, which works out the difference since its last reading:

    bash scripts/wf.sh cost sanad meter "<conversation>" <task> "<activity>" <input> <cache_read> <cache_write> <output> <cost_usd> "<what was done>"

The five numbers are the running totals in `external_metadata.usage`, as they are. Activities: `project chat`, `takeover`
(reading in at the start), `task start` (brief and start), `following a build`, `wake-up` (a turn started by a GitHub notice or another conversation, not by the owner,
that only reads it and answers; if it starts a review, the rest is `review`), `review`, `fixes`, `records and merge`,
`workflow change`, `side request`. Take a reading when a new part begins, at the start of a turn (the totals change only
when a turn ends): the usage since the last reading belongs to the part that just ended. A review helper's usage is in the
totals of the conversation that started it, so read before it starts and after it ends. Name the conversation in plain
words, without session ids (this repository is public). COSTS.md, "Where the usage goes", adds it all up.

**The project chat** is logged too, activity `project chat`, task `_project-chat`: the conversation that runs a task takes a
reading of it at its handover (`get_session` on its own `parent_session_id`, named "project chat, from <day> <time> UTC").
The project chat is replaced by a fresh one now and then: the coordinator passes on the last totals of the one before.

Where no real figure can be read, use `cost ... add` and estimate (steps x conversation size) and write "~" before each estimated number.
`costs.py` adds the list-price dollar figure (column list_price_usd) and keeps "~" on estimates. A Run usage line in
REVIEW.md or a fix commit still counts; do not log the same run twice.

## 1. App tasks: a helper only when the review is due

**In the project (owner, 22 Dec 2026, from task 28 on):** one fresh conversation runs one app task from start to merge and
then hands over (CLAUDE.md, "One fresh conversation per job"). It starts the task, ends its turn while GitHub works,
starts one fresh review helper when the review queue says the review is due (the brief below). When the last review says
APPROVED it updates HANDOFF.md, logs its usage under the task and releases the lock, without waiting for the merge: a
script runs the full checks on the work combined with main (about 40 minutes) and merges it. It follows only the review
queue and sets itself no reminders. When a review or fix is due it runs `bash scripts/wf.sh orchestrator sanad beat --name
"<its title>"` first: without a sign of life the notice is sent again after about 30 minutes (owner, 23 Dec 2026).
**What may wake it:** a review or fix that is due, a failure or a stall. Approvals and
merges are not posted (owner, 22 Dec 2026); STATUS.md has them. A merge that stops is posted as "Fix due" or "NOT
merged", and whoever follows the queue then starts one fix helper for it, also for the task before theirs. When no
conversation comes next, the last one keeps following the queue, so that a problem is not missed.

**Preparing the next app task** is the first step of its own conversation, while the checks of the task before may still
run: compare its brief with the newest code (the approved work is on the branch `task/sanad/<task before>` until it is
merged), add SENIOR-TESTER, then `bash scripts/wf.sh ready sanad <task> --after <task before> --owner "<their words,
date>"`. It then starts by itself. Anything only the owner can start (Antigravity) is told to them in that conversation's
first report; the agent itself refuses to begin before the task it depends on is merged. A "lesson tester finished" note is for a lesson review conversation: pass it on to the coordinator in one
message and end the turn. The rest of this section, which has a starter
and a review starter routine, is for when the owner's main chat runs the tasks; the review helper's brief is the same.

**Starting a task** is not a review. The main chat starts it with a short starter helper (or the owner starts it on
GitHub: Actions > Records > Run workflow, the task under "start"). The starter sharpens the brief one task ahead
where that is the rule (Opus builder notes), starts the round (`bash scripts/wf.sh work sanad <task> --worker opencode
--model <model> --github`), updates HANDOFF.md, reports in one line, and **ends**. It does not wait for the loop, does not
subscribe to pull request activity, and does not run the review. The GitHub loop (build, tester fix, full checks) needs
no Claude at all.

**The signal.** When a round is ready, Records posts on the review-queue pull request (#1) a line that starts with
`Review due: sanad/<task> round <N>` (or `Fix due` for the Opus fixer). The review starter routine copies it into the
main chat as one line, in exactly this form, one line per item:

    REVIEW DUE (app task): sanad/<task> round <N>, instructions projects/sanad/tasks/<task>/round-<N>/REVIEW-REQUEST.md
    FIX DUE (app task): sanad/<task> round <N>, instructions projects/sanad/tasks/<task>/round-<N>/REVIEW.md
    REVIEW DUE (lesson set): sanad/<task>, agent pull request #<N>, findings projects/sanad/agent-tester/pr-<N>-<task>.md

On such a line the main chat starts a **fresh** Opus helper for that one item (the owner's standing ask: no
question first), with the brief below. One helper per item; a lean re-review after a larger fix is the next
`REVIEW DUE` line and gets its own fresh helper.

**The model (owner, 22 Dec 2026: reviews on Opus 5.6).** A session keeps the agent definitions it loaded at its start,
so the `supervisor` agent can still start on an older model after `.claude/agents/supervisor.md` changed (task 26's first
review ran on Opus 5.5 that way). Start it with the Agent tool's `model: "opus"` and, once per session, first ask a
one-line helper which model id it runs on. If it is not `claude-opus-5-6`, tell the owner before the review.

**The brief of an app-task review (or fix) helper** contains:
1. The task, the round, and the path of `REVIEW-REQUEST.md` (or, for a fix, the round's `REVIEW.md`): the
   instructions are there (reviewer fixes its own findings, lean re-review rule, MISTAKES-TO-AVOID.md, content
   quality, full checks with every browser test once before approving, the Run usage line with `started=<UTC>`).
2. The owner's standing rules from the main chat's notes that the request file may lack (rerun only the failing
   tests while fixing and the full suite once at the end; read every screen or gate a browser test passes before
   writing it; check user-facing text for accuracy, clarity, faithful Arabic and English, safety wording and links).
3. These working rules, word for word:
   - Work in few steps: read the request, the round's check summary and the diff in a few large reads; put several
     independent commands in one step; make related edits together.
   - Follow the READ LEAN list in the request: every changed line and the whole brief once, no logs, nothing twice.
     Run checks through `bash scripts/quiet.sh <name> <command>`. Report back in at most 15 lines; the details are in
     REVIEW.md, and the conversation that started you does not read it again.
   - Do not subscribe to pull request activity and do not watch the review queue.
   - To wait for a GitHub run, use one blocking command per step of up to 10 minutes (a loop with sleep inside one
     command), never many short polls, and never a gap of an hour or more between steps.
   - When the review is pushed (or CHANGES REQUIRED is written for the next fresh helper), write the Run usage line,
     update HANDOFF.md, send the report, and end. Do not stay to watch anything.

## 2. Lesson sets: the lean full review

The owner's "Keep full reviews" stands: the review reads every lesson of the set, in English and Arabic. What changes
is how: one review pack instead of one file at a time, and one change list instead of one edit at a time.

1. Wait until "Agent change log", "Agent PR checks" and "Agent lesson tester" have finished.
2. Check out the pull request's branch and build the pack (temporary, outside the repository):
   `python3 -I scripts/lesson-review.py pack <task> --base origin/main`
   It prints the folder (by default `$TMPDIR/sanad-review/<task>/`): `part-01.md`, `part-02.md`, ... and `drafts.json`.
3. Read every part once, in order, each in one step (the Read tool). Part 1 starts with the tester's findings and the
   other changed academy files (practicals, syllabus) as a diff. Each lesson follows with English and Arabic side by
   side, field by field, with the path of every text (`blocks/2/items/1`), the quizzes with the right answer marked
   `(RIGHT)`, a quiz balance line, a mark where Arabic and English answers differ, and the tester's draft edits for
   that lesson (`DRAFT S12`). A draft marked `OLD TEXT FOUND 0 TIMES` no longer matches the file.
4. Judge as before (ANTIGRAVITY-SETUP.md, "The Opus review of an agent lesson pull request"): every finding and
   draft, facts and safety wording, Arabic against English, quizzes with realistic wrong options.
5. Write all decisions into one change list (a JSON list, in the pack folder) and apply it once:
   `python3 -I scripts/lesson-review.py apply <pack folder>/changes.json`
   - `{"draft": "S12"}` takes a draft as it is; `{"draft": "S19-S48"}` takes a range; `{"draft": "S7", "new_text":
     "..."}` takes it with your own wording.
   - `{"file": "lessons/<field>/<lesson>.en.json", "old_text": "...", "new_text": "..."}` replaces text that occurs once.
   - `{"file": ..., "path": "quiz/2/answer", "old": 1, "new": 3}` replaces one value; `"insert"` and `"delete"` add
     or remove a list item (see the top of the script).
   Nothing is written unless every change applies; the error names each change that failed, so fix those entries
   and run it again. Every fix lands in the lesson's own file, with its formatting kept; the pack and the change list
   are never committed.
6. Practicals and syllabus changes are small: edit them directly. Then run the checks in one step (the lesson checker
   and the tests as before), fix what fails, and commit. Then write `tasks/<task>/round-1/REVIEW.md` (ending with the Run
   usage line and `VERDICT: APPROVED`; new mistakes under "## New mistakes to avoid"), commit it on the same branch and
   run `bash scripts/wf.sh approve-lessons sanad <task>`. GitHub combines it with main (the usual clashes in
   AGENT-RUNS.md and practicals.json included), runs the full checks with every browser test, merges it and updates the
   records and STATUS.md. Do not start the browser tests yourself, do not touch HANDOFF.md, MISTAKES-TO-AVOID.md or the
   `state` file on that branch (the script refuses them), and do not wait. If it stops, the review queue says why.
7. No parallel Opus helpers for reading (they cost about half again as much on set 38). Aim for under 50 steps.
8. Add `started=<UTC>` to the Run usage line, as for every Opus review.
9. If a product test fails only because the new lessons exist, the test is wrong, not the lessons (owner, 22 Dec 2026).
   Fix it so it holds for every later set too: count from the content files, find an unwritten lesson from the files, or
   use a temporary content folder. Never just swap in another field that is still empty. Search the other tests for the
   same assumption before pushing. On 22 December all 14 fields were filled with stand-in lessons: only
   `tests/unit/search/suggestions.test.ts` broke (search shows at most 8 suggestions, and appliance lessons pushed the
   field "Home appliances" out), so set 35 breaks it unless task 26's review has already fixed it.
