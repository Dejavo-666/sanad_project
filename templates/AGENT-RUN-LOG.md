# Agent run: <task>

- Date: <YYYY-MM-DD, UTC>
- Task: <task folder name, for example 31-lessons-automotive-3-4>
- Lane: <lessons or content>
- Branch: <this branch: agent/<task> for lessons, agent/<task>-content for content>
- Base: <the Sanad main commit this branch started from: git rev-parse upstream/main, at the start>
- Model: <the Gemini model this run used>
- Started by: <automation name, or "by hand">

## Report

In plain language the owner can follow:
- Summary in two or three sentences.
- Each step: what you did, why, and the result.
- Checks: the exact command (bash scripts/agent-quick-check.sh ...) and its result lines.
- Anything unfinished, uncertain, or different from the brief.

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
