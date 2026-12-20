# Agent run: <task>

- Date: <YYYY-MM-DD, UTC>
- Task: <task folder name, for example 31-lessons-automotive-3-4; in the pictures lane: pictures>
- Lane: <lessons, content or pictures>
- Branch: <this branch: agent/<task> for lessons, agent/<task>-content for content, agent/pictures-<YYYYMMDD>-<n> for pictures>
- Base: <the Sanad main commit this branch started from: git rev-parse upstream/main, at the start>
- Model: <the Gemini model this run used>
- Started by: <automation name, or "by hand">

## Report

In plain language the owner can follow:
- Summary in two or three sentences.
- Each step: what you did, why, and the result.
- Checks: the exact command (bash scripts/agent-quick-check.sh ...) and its result lines.
- Anything unfinished, uncertain, or different from the brief.
- Pictures lane: "Not made:" with every skipped slot (lesson, slot, the reason in one sentence), or "Not made: none".

## Usage

Every run, every lane (the owner's request of 20 December 2026). Keep these keys exactly; numbers as plain digits, 0
when none. Times in UTC from `date -u '+%Y-%m-%d %H:%M'`. GitHub copies this part into the cost log (COSTS.md) when the
pull request merges; never edit the cost log yourself.

- started: <YYYY-MM-DD HH:MM, when the run began>
- ended: <YYYY-MM-DD HH:MM, just before the final push>
- lane: <lessons, content or pictures>
- lessons written: <lesson files added or rewritten in this run; 0 in the pictures lane>
- pictures made: <pictures kept and committed (added or replaced); 0 in the other lanes>
- redo tries: <slots from REDO.json (queue entries with "redo") that this run tried; 0 in the other lanes>
- rejected by self-check: <pictures you made and threw away after your own check, every try counted>
- slots skipped: <slots listed under "Not made" in the report>
- quota before: <the plan quota the command below showed at the start>
- quota after: <the same at the end>
- quota command: <the one command you tried to read the plan quota, or "none offered">
- quota command result: <worked, or what it answered, in one line>

If no command shows the quota, write the next line instead of the two "quota before/after" lines, exactly:

- quota: not visible (read Antigravity Settings > Models)

## Files changed

One row for EVERY file this branch added, changed or deleted in the product folder (not this log and not AGENT-RUNS.md).
Action is exactly: added, changed or deleted.

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/content/academy/lessons/<field>/<slug>.en.json | added | New lesson on ..., with quiz of 5 questions | Brief asks for this lesson in level 3 |

## Mistakes check

Content lane only (lessons skip this part): one row for every item of projects/sanad/MISTAKES-TO-AVOID.md, by its id.

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | <the product file that shows it> |
