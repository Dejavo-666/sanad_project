#!/usr/bin/env bash
# Workflow engine. Run "bash scripts/wf.sh help" for the commands.
# Needs only bash and git, so it runs in Git Bash on Windows and on Linux.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
# shellcheck disable=SC1091
source "$ROOT/workflow.conf"
WT_ROOT="$ROOT/.wt"
LOCK="$WT_ROOT/.lock"
HAVE_LOCK=""

die() { echo "ERROR: $*" >&2; exit 1; }
say() { echo "[workflow] $*"; }
now() { date '+%Y-%m-%d %H:%M'; }

# Commits never carry a personal address (the repository is public) and work even when no git name is set up.
case "$(git config user.email 2>/dev/null)" in
  *@users.noreply.github.com|noreply@anthropic.com|*@localhost) ;;
  *) export GIT_AUTHOR_NAME="sanad-bot" GIT_AUTHOR_EMAIL="sanad-bot@users.noreply.github.com"
     export GIT_COMMITTER_NAME="sanad-bot" GIT_COMMITTER_EMAIL="sanad-bot@users.noreply.github.com" ;;
esac
# Every push is checked for personal addresses (.githooks/pre-push), unless this copy already has hooks of its own.
[ ! -f "$ROOT/.githooks/pre-push" ] || [ -n "$(git config core.hooksPath)" ] || git config core.hooksPath .githooks

# ---------- lock: parallel workers take turns writing to the main folder ----------
lock() {
  local i=0
  mkdir -p "$WT_ROOT"
  until mkdir "$LOCK" 2>/dev/null; do
    local owner; owner="$(cat "$LOCK/pid" 2>/dev/null || true)"
    if [ -n "$owner" ] && ! kill -0 "$owner" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
    i=$((i + 1)); [ "$i" -gt 120 ] && die "Another step held the lock for 2 minutes ($LOCK)."
    sleep 1
  done
  echo $$ > "$LOCK/pid"; HAVE_LOCK=1
}
unlock() { [ -n "$HAVE_LOCK" ] && rm -rf "$LOCK"; HAVE_LOCK=""; }
trap unlock EXIT

# Merging approved work and starting the next app task by script (22 December 2026).
# shellcheck disable=SC1091
source "$ROOT/scripts/merge-gate.sh"

# ---------- helpers ----------
valid_name() { [[ "$1" =~ ^[a-z0-9][a-z0-9-]{0,40}$ ]] || die "Use lowercase letters, numbers and dashes: '$1'"; }

set_paths() { # project [task]
  [ -n "${1:-}" ] || die "Which project?"
  valid_name "$1"; P="$1"; PDIR="projects/$P"; PRODUCT="$PDIR/product"
  [ -d "$PDIR" ] || die "No project '$P'. Create it: bash scripts/wf.sh new $P"
  if [ $# -gt 1 ]; then
    valid_name "$2"; T="$2"; TDIR="$PDIR/tasks/$T"; WT="$WT_ROOT/$P-$T"; BRANCH="task/$P/$T"
    [ -d "$TDIR" ] || die "No task '$T' in project '$P'."
  fi
}

load_state() { # task dir
  STATUS="planned"; ROUND=0; FAILED_REVIEWS=0; TASK_WORKER=""; TASK_MODEL=""; COMMIT=""; PID=""; UPDATED=""
  # shellcheck disable=SC1090,SC1091
  [ -f "$1/state" ] && source "$1/state"
  return 0
}
save_state() {
  UPDATED="$(now)"
  {
    echo "STATUS=\"$STATUS\""; echo "ROUND=$ROUND"; echo "FAILED_REVIEWS=$FAILED_REVIEWS"
    echo "TASK_WORKER=\"$TASK_WORKER\""; echo "TASK_MODEL=\"$TASK_MODEL\""; echo "COMMIT=\"$COMMIT\""; echo "PID=\"$PID\""
    echo "UPDATED=\"$UPDATED\""
  } > "$TDIR/state"
}

write_status() ( # writes the summary page for project $P; a subshell, so it cannot change the current task's state
  local d t title total=0 ok=0 report review word s
  for d in "$PDIR"/tasks/*/; do
    [ -d "$d" ] || continue
    total=$((total + 1)); load_state "${d%/}"; [ "$STATUS" = approved ] && ok=$((ok + 1))
  done
  {
    echo "# $P: status"; echo
    echo "**$ok of $total tasks approved.** Updated $(now)."; echo
    now_section
    echo "[Accounts](ACCOUNTS.md) | [Plan](PLAN.md) | [Finished product](product/) | [Handoff note](HANDOFF.md) | [Usage](USAGE.md)"; echo
    echo "## All tasks"; echo
    echo "| Task | Status | Worker | Rounds | Latest report | Latest review | Final commit |"
    echo "|---|---|---|---|---|---|---|"
    for d in "$PDIR"/tasks/*/; do
      [ -d "$d" ] || continue
      d="${d%/}"; t="$(basename "$d")"; load_state "$d"
      title="$(sed -n 's/^# *//p;/^# /q' "$d/BRIEF.md" | head -n 1 | tr '|' '/')"
      case "$STATUS" in
        planned) word="Not started" ;;
        running) word="Worker busy" ;;
        github) word="Worker busy on GitHub" ;;
        review) word="Waiting for review" ;;
        changes) word="Sent back for edits" ;;
        conflict) word="Overlaps another task; sent back" ;;
        failed) word="Worker run failed" ;;
        approved) word="**Approved**" ;;
        *) word="$STATUS" ;;
      esac
      report="-"; review="-"
      for s in $(seq 1 "$ROUND"); do
        [ -f "$d/round-$s/REPORT.md" ] && report="[round $s](tasks/$t/round-$s/REPORT.md)"
        [ -f "$d/round-$s/REVIEW.md" ] && review="[round $s](tasks/$t/round-$s/REVIEW.md)"
      done
      echo "| [$t](tasks/$t/BRIEF.md) $title | $word | ${TASK_WORKER:--}${TASK_MODEL:+ ($TASK_MODEL)} | $ROUND | $report | $review | ${COMMIT:+\`$COMMIT\`} |"
    done
  } > "$PDIR/STATUS.md"
)

# Opus fix rounds of the current task so far (BY-REVIEWER rounds: a reviewer's own larger fix, the owner's rule of
# 20 December 2026, counts as fix 1; then the Opus fixer's); capped by MAX_FIXES.
fixes_used() { local n; n="$(ls -d "$TDIR"/round-*/BY-REVIEWER 2>/dev/null | wc -l)"; echo "${n// /}"; }

# Dependencies of a task, from the "Depends on:" line of its brief.
task_deps() { sed -n 's/^Depends on: *//p' "$1/BRIEF.md" | head -n 1 | tr ',' ' '; }

# One line on the Antigravity agent's pictures lane (task 64 Part B, 20 December 2026): lesson picture slots on main
# that have a picture (a quick count of the manifests and the English lesson files, no TypeScript), and the open
# pictures pull request when the GitHub CLI can tell. Nothing when the product has no pictures folder.
pictures_line() {
  local pics="$PRODUCT/content/academy/pictures" counts repo prs
  [ -d "$pics" ] && command -v node >/dev/null || return 0
  counts="$(node -e '
    const fs = require("fs"), path = require("path"); const [pics, lessons] = process.argv.slice(1);
    const dirs = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(d, e.name)) : []);
    let made = 0, slots = 0;
    for (const f of dirs(pics)) for (const l of dirs(f)) { const m = path.join(l, "pictures.json"); if (fs.existsSync(m)) made += (JSON.parse(fs.readFileSync(m, "utf8")).pictures || []).length; }
    for (const f of dirs(lessons)) for (const n of fs.readdirSync(f).filter((n) => n.endsWith(".en.json"))) {
      for (const b of JSON.parse(fs.readFileSync(path.join(f, n), "utf8")).blocks || []) slots += b.type === "image" ? 1 : (b.type === "steps" || b.type === "order") ? (b.pictures || []).length : 0;
    }
    console.log(`${made} of ${slots}`);' "$pics" "$PRODUCT/content/academy/lessons" 2>&1)" || counts="not counted ($(printf '%s' "$counts" | tail -n 1 | cut -c1-120))"
  prs="open pull request: not checked (no GitHub CLI here)"
  repo="$(git remote get-url origin 2>/dev/null | sed -nE 's#.*github\.com[:/]([^/]+/[^/.]+)(\.git)?$#\1#p')"
  if [ -n "$repo" ] && command -v gh >/dev/null; then
    if prs="$(timeout 15 gh api "repos/$repo/pulls?state=open&per_page=100" \
        --jq '[.[] | select(.head.ref | startswith("agent/pictures-")) | "#\(.number) \(.head.ref)"] | join(", ")' 2>&1)"; then
      prs="open pull request: ${prs:-none}"
    else prs="open pull request: could not ask GitHub ($(printf '%s' "$prs" | tail -n 1 | cut -c1-80))"; fi
  fi
  echo "- **Pictures lane** (Antigravity agent, merged lessons only, 30 pictures a run, 12 in its first): $counts lesson picture slots have a picture on main; $prs"
}

# The short part at the top of STATUS.md (the owner's request, 16 December 2026): the one place to read what is
# happening now. Rebuilt with STATUS.md after every step. Runs inside write_status's subshell.
now_section() {
  local d t n w lines="" ready="" ready_pc="" ready_agent="" dep ok2 holder
  for d in "$PDIR"/tasks/*/; do
    d="${d%/}"; t="$(basename "$d")"; load_state "$d"
    case "$STATUS" in
      approved) continue ;;
      planned)
        ok2=1
        for dep in $(task_deps "$d"); do
          [ -f "$PDIR/tasks/$dep/state" ] && grep -q '^STATUS="approved"' "$PDIR/tasks/$dep/state" || { ok2=""; break; }
        done
        if [ -f "$d/READY-TO-START" ]; then lines="$lines- **$t**: ready; starts by itself once what it needs is merged"$'\n'
        elif [ -f "$d/WAITS-FOR-OWNER" ]; then lines="$lines- **$t**: not started; **waits for the owner:** $(head -n 1 "$d/WAITS-FOR-OWNER" | cut -c1-200)"$'\n'
        elif [ -n "$ok2" ]; then
          # REMOTE-AGENT: the task is the Antigravity agent's (the owner's choice of 20 December 2026); the PC never starts it.
          if [ -f "$d/REMOTE-AGENT" ]; then ready_agent="$ready_agent $t"
          elif [ "$(sed -n 2p "$d/SENIOR-TESTER" 2>/dev/null | tr -d ' \r')" = report-only ]; then ready_pc="$ready_pc $t"; else ready="$ready $t"; fi
        fi; continue ;;
      github) w="running on GitHub (automatic worker and tester loop)" ;;
      running) w="worker busy on the computer" ;;
      review) w="$(gate_words "$d")" ;;
      changes) w="review asked for changes" ;;
      conflict) w="overlaps main; merge fix due" ;;
      failed) w="worker run failed" ;;
      *) w="$STATUS" ;;
    esac
    TDIR="$d"; n="$(fixes_used)"
    w="$w; round $ROUND; Opus fixes used $n of ${MAX_FIXES:-3}; last change $UPDATED"
    [ -f "$d/round-$ROUND/STUCK" ] && grep -q "^$STATUS $ROUND:" "$d/round-$ROUND/STUCK" &&
      w="$w. **Waiting:** $(cut -d: -f2- "$d/round-$ROUND/STUCK" | head -n 1 | sed 's/^ *//' | cut -c1-200)"
    lines="$lines- **$t**: $w"$'\n'
  done
  holder="none"
  [ -f "$PDIR/ORCHESTRATOR.lock" ] && holder="$(sed -n 's/^NAME=//p' "$PDIR/ORCHESTRATOR.lock") since $(sed -n 's/^SINCE=//p' "$PDIR/ORCHESTRATOR.lock") UTC$(sed -n 's/^JOB=/, for /p' "$PDIR/ORCHESTRATOR.lock")"
  echo "## Now"; echo
  if [ -n "$lines" ]; then printf '%s' "$lines"; else echo "- Nothing is running or waiting."; fi
  # Approvals and merges are written here and posted nowhere (the owner's rule, 22 December 2026).
  echo "- **Approved and merged last** (UTC):$(merged_lately)"
  echo "- **Can start on GitHub** (dependencies approved, not started):${ready:- none}"
  echo "- **Lessons that can start** (Gemini writes them on the owner's PC, so they need it on):${ready_pc:- none}"
  echo "- **Lessons for the Antigravity agent** (Gemini in Google's cloud, up to 2 open pull requests at a time; the PC never starts them):${ready_agent:- none}"
  pictures_line
  # The loop's stronger last attempt, so the status says who builds (the owner's request of 18 December 2026).
  # DeepSeek rounds (deepseek/...) use OPENCODE_ESCALATE_MODEL_DEEPSEEK. Off while ESCALATE_ON=no (owner, 18 Dec 06:08 UTC).
  local esc="${OPENCODE_ESCALATE_MODEL_DEEPSEEK:-${OPENCODE_ESCALATE_MODEL:-}}"
  [ "${ESCALATE_ON:-yes}" != no ] || esc=""
  if [ "${TESTER_FIXES:-no}" = yes ]; then
    echo "- **GitHub loop (app tasks):** one build by the task's worker model; if its checks fail, the senior tester fixes them in one run (its earlier tests locked); then the full checks and the Opus review, which fixes what is left. Tasks with OLD-LOOP keep the old loop."
  elif [ -n "$esc" ]; then
    echo "- **GitHub loop:** ${ESCALATE_AFTER:-3} attempts by the task's worker model, then 1 by ${esc#*/}, then the Opus review"
  else echo "- **GitHub loop:** up to ${ESCALATE_AFTER:-3} attempts by the task's worker model, then the Opus review (no stronger-model try)"; fi
  echo "- **Orchestrator session:** $holder"
  echo
}

# Commits only this project's records. Call while holding the lock.
# Rebuilds USAGE.md (time and Gemini allowance per round, the owner's request of 15 December 2026) and prints this round's line.
# Also rebuilds COSTS.csv and COSTS.md: model, tokens, cost, time and result of every run (the owner's request of 17 December 2026).
usage_note() { local py; py="$(command -v python3 || command -v python)" && "$py" -I "$ROOT/scripts/usage.py" "$PDIR" "$T" "$ROUND" 2>/dev/null; cost_note; return 0; }
cost_note() { # [--fetch]
  local py; py="$(command -v python3 || command -v python)" || return 0
  "$py" -I "$ROOT/scripts/costs.py" "$PDIR" ${GITHUB_ACTIONS:+--fetch} "$@" >/dev/null 2>&1 || true
}

commit_records() { # message
  write_status
  git add -- "$PDIR" || return 1
  git diff --cached --quiet -- "$PDIR" || git commit -q -m "$1" -- "$PDIR"
  push_main
}

# Effort level (OpenCode "variant") for a model: its entry in OPENCODE_VARIANTS ("model=variant ..."), else OPENCODE_VARIANT.
variant_for() { # model
  local e
  for e in ${OPENCODE_VARIANTS:-}; do [ "${e%%=*}" = "$1" ] && { printf '%s' "${e#*=}"; return; }; done
  printf '%s' "${OPENCODE_VARIANT:-}"
}

# ---------- records on GitHub (the owner's rule, 15 December 2026) ----------
# The records live on GitHub's main, so the computer can be closed: GitHub (.github/workflows/records.yml, "gh-records")
# collects finished rounds, sends them for review, acts on the review and starts the next round. Every commit of
# records is pushed at once, after taking in what GitHub recorded meanwhile. WF_NO_PUSH=1 turns this off.
on_runner() { [ "${GITHUB_ACTIONS:-}" = true ]; }
has_origin() { [ -z "${WF_NO_PUSH:-}" ] && git remote get-url origin >/dev/null 2>&1; }
records_on_github() { has_origin && [ -f "$ROOT/.github/workflows/records.yml" ]; }
remote_has() { git ls-remote --exit-code -q origin "refs/heads/$1" >/dev/null 2>&1; }
notes_file() { echo "$TDIR/github.env"; } # upload notes of the round running on GitHub; kept in git

# Takes in main from GitHub. Call while holding the lock. On this computer it takes in records only: a change to the
# scripts is never pulled in while a command runs (bash reads its script while running); pull it when nothing runs.
sync_main() {
  local c
  if ! git fetch -q origin main 2>/dev/null; then remote_has main && return 1; return 0; fi # no main there yet: push it
  git merge-base --is-ancestor FETCH_HEAD HEAD && return 0
  if ! on_runner && ! git diff --quiet HEAD...FETCH_HEAD -- . ':(exclude)projects'; then
    say "main on GitHub has new workflow files. Pull it when no command runs: git pull --no-edit origin main"; return 1
  fi
  if ! git merge -q --no-edit FETCH_HEAD >/dev/null 2>&1; then
    c="$(git diff --name-only --diff-filter=U)"
    if [ -n "$c" ] && ! grep -qvE '(^|/)(STATUS\.md|USAGE\.md|COSTS\.md|COSTS\.csv)$' <<< "$c"; then
      # Only generated pages differ: STATUS.md is rebuilt below, the cost pages at the next cost run (task 27's round 1
      # never reached main on 22 December, because Costs had pushed COSTS.csv a few seconds earlier).
      # shellcheck disable=SC2086
      git checkout -q --theirs -- $c && git add -- $c && git commit -q --no-edit || { git merge --abort; return 1; }
    else git merge --abort 2>/dev/null; say "main on GitHub and here changed the same records: $c"; return 1; fi
  fi
  if [ -n "${PDIR:-}" ]; then write_status; git add -- "$PDIR/STATUS.md"; git diff --cached --quiet || git commit -q -m "[$P] summary page rebuilt"; fi
  return 0
}

push_main() {
  has_origin || return 0
  [ "$(git rev-parse --abbrev-ref HEAD)" = main ] || return 0
  local i
  for i in 1 2 3 4 5; do
    sync_main || return 0
    git push -q origin HEAD:refs/heads/main 2>/dev/null && return 0
    sleep $((i * 3))
  done
  say "Could not push main to GitHub. It goes with the next push."; return 0
}

# Keeps the task branch on GitHub, so that GitHub can carry on with it, and takes in a newer one from there.
push_task() { has_origin && git show-ref -q --verify "refs/heads/$BRANCH" && git push -q --force origin "$BRANCH:refs/heads/$BRANCH" 2>/dev/null; return 0; }
sync_task() {
  has_origin || return 0
  local r l
  git fetch -q origin "refs/heads/$BRANCH" 2>/dev/null || return 0
  r="$(git rev-parse FETCH_HEAD)"
  if ! git show-ref -q --verify "refs/heads/$BRANCH"; then git branch -q "$BRANCH" "$r"; return 0; fi
  l="$(git rev-parse "$BRANCH")"
  [ "$l" != "$r" ] && git merge-base --is-ancestor "$l" "$r" || return 0
  if [ -d "$WT" ]; then git -C "$WT" merge -q --ff-only "$r"; else git branch -q -f "$BRANCH" "$r"; fi
}

# Upload notes for a round started before they were kept in git (or on another machine): rebuilt from its start commit.
notes_from_start() {
  local ref="refs/github-starts/$P/$T" s before base start
  git fetch -q origin "+refs/heads/cloud/$P/$T/r$ROUND/start:$ref" 2>/dev/null || return 1
  s="$(git rev-parse "$ref")"; before="$(git rev-parse "$s^")"
  if git rev-parse -q --verify "$before^2" >/dev/null; then base="$(git rev-parse "$before^2")"; start="$(git rev-parse "$before^1")"
  else base="$(git merge-base "$before" HEAD 2>/dev/null || git rev-parse HEAD)"; start="$before"; fi
  [ -n "$COMMIT" ] && git merge-base --is-ancestor "$COMMIT" "$before" 2>/dev/null && start="$(git rev-parse "$COMMIT")"
  { echo "BASE=$base"; echo "BEFORE=$before"; echo "START=$start"; echo "SENT=\"$(git log -1 --format=%ci "$s")\""
    echo "AUTO=$(git show "$s:.handoff/job.env" 2>/dev/null | tr -d '\r' | sed -n 's/^AUTO=//p')"; } > "$(notes_file)"
}

# The worker's copy, made from the task branch (from GitHub, or at the round's start commit) when it is missing.
ensure_worktree() { # start commit
  [ -d "$WT" ] && return 0
  git worktree prune
  git show-ref -q --verify "refs/heads/$BRANCH" || git fetch -q origin "+refs/heads/$BRANCH:refs/heads/$BRANCH" 2>/dev/null ||
    git branch -q "$BRANCH" "$1" || return 1
  git worktree add -q "$WT" "$BRANCH"
}

# Every post wakes a Claude conversation, which sends its whole history again: post only when a review or a fix is due,
# something failed or the owner is needed. Approvals and merges are only written to STATUS.md (owner, 22 Dec 2026).
# Tells whoever follows the review queue (a pull request this project's Claude thread watches) that something is due.
ring() { # message
  local pr="${REVIEW_QUEUE_PR:-}"
  [[ "$pr" =~ ^[0-9]+$ ]] && on_runner && command -v gh >/dev/null || { say "$1"; return 0; }
  gh api -X POST "repos/$GITHUB_REPOSITORY/issues/$pr/comments" -f body="$1" >/dev/null 2>&1 || say "Could not post to the review queue: $1"
}

# The stall watch sends a notice again when nobody shows a sign of life within about 30 minutes (owner, 23 Dec 2026).
beat_first() { echo "First run: bash scripts/wf.sh orchestrator $P beat --name \"<this conversation's title>\"; without it this is sent again after about 30 minutes."; }

# A report-only (lesson) round back from GitHub: failed checks or TESTER-VERDICT: FAIL send it back to the worker by
# itself, up to 3 times since the last review. Returns 0 when it sent the round back, 1 when it is ready for review.
# Call without the lock. Used by "auto" on the computer and by "gh-records" on GitHub.
lesson_decide() {
  local rd="$TDIR/round-$ROUND" k sent=0
  LESSON_FAIL=""
  grep -qs '^RESULT: FAILED' "$rd/PRECHECK.md" && LESSON_FAIL="the automatic checks failed"
  grep -qs '^TESTER-VERDICT: FAIL' "$rd/FINDINGS.md" && LESSON_FAIL="${LESSON_FAIL:+$LESSON_FAIL, and }the tester found problems"
  for ((k = 1; k < ROUND; k++)); do
    [ -f "$TDIR/round-$k/REVIEW.md" ] && sent=0; [ -f "$TDIR/round-$k/TESTER-SENT-BACK" ] && sent=$((sent + 1))
  done
  if [ -n "$LESSON_FAIL" ] && [ "$sent" -lt 3 ]; then
    say "Round $ROUND: $LESSON_FAIL. Back to the worker automatically (tester send-back $((sent + 1)) of 3)."
    lock; echo "$LESSON_FAIL" > "$rd/TESTER-SENT-BACK"; STATUS="changes"; save_state
    commit_records "[$P/$T] round $ROUND: sent back by the tester"; unlock
    return 0
  fi
  return 1
}

# ---------- commands ----------
cmd_apply() { # copies the supervisor model from workflow.conf to where Claude Code reads it (start.ps1 passes the orchestrator's)
  local v
  for v in "$ORCHESTRATOR_MODEL" "$ORCHESTRATOR_EFFORT" "$SUPERVISOR_MODEL" "$SUPERVISOR_EFFORT"; do
    [[ "$v" =~ ^[A-Za-z0-9._-]+$ ]] || die "Bad model or effort value in workflow.conf: '$v'"
  done
  sed -i -E "s/^model: .*/model: $SUPERVISOR_MODEL/; s/^effort: .*/effort: $SUPERVISOR_EFFORT/" .claude/agents/supervisor.md
  say "Orchestrator: $ORCHESTRATOR_MODEL ($ORCHESTRATOR_EFFORT). Supervisor: $SUPERVISOR_MODEL ($SUPERVISOR_EFFORT). Worker: $WORKER ${WORKER_MODEL:-(default model)}."
}

cmd_new() {
  [ -n "${1:-}" ] || die "Usage: new <project>"
  valid_name "$1"
  [ -e "projects/$1" ] && die "projects/$1 already exists."
  mkdir -p "projects/$1/tasks" "projects/$1/product"
  cp templates/ACCOUNTS.md templates/PLAN.md "projects/$1/"
  touch "projects/$1/product/.gitkeep" "projects/$1/tasks/.gitkeep"
  set_paths "$1"; lock; commit_records "[$P] project created"; unlock
  say "Created projects/$1"
}

cmd_task() {
  [ $# -eq 2 ] || die "Usage: task <project> <NN-task-name>"
  set_paths "$1"; valid_name "$2"
  # agent/pictures-<date>-<n> is the Antigravity agent's pictures lane (task 64 Part B), so no task may look like it.
  [[ "$2" == pictures-* ]] && die "A task name never starts with 'pictures-': agent/pictures-... branches are the agent's pictures lane."
  [ -e "$PDIR/tasks/$2" ] && die "Task '$2' already exists."
  mkdir -p "$PDIR/tasks/$2"; cp templates/BRIEF.md "$PDIR/tasks/$2/BRIEF.md"
  say "Fill in $PDIR/tasks/$2/BRIEF.md"
}

# Every item of MISTAKES-TO-AVOID.md with a fixed id (M1..., R1...), for app tasks (not lesson writing). Empty when
# there is none or Node is missing. The owner's rule of 18 December 2026: the worker sees every item at the top and at
# the end of its prompt and answers each one in MISTAKES-CHECK.md; on GitHub a gate fails the round before the tester
# when that file is missing, skips an item or answers vaguely (scripts/mistakes-gate.mjs).
mistakes_list() {
  tester_report_only && return 0
  [ -s "$PDIR/MISTAKES-TO-AVOID.md" ] && command -v node >/dev/null || return 0
  node "$ROOT/scripts/mistakes-gate.mjs" list "$PDIR/MISTAKES-TO-AVOID.md" 2>/dev/null || true
}

build_prompt() { # round, conflicted files
  local mlist; mlist="$(mistakes_list)"
  if [ -n "$mlist" ]; then
    echo "# MISTAKES EARLIER TASKS MADE: AVOID EVERY ONE (read this first)"
    echo "Reviews caught each mistake below in an earlier task of this project. Every item applies to you, not only the ones that look related: read all $(grep -c '^[MR][0-9]*\. ' <<< "$mlist") now, keep them in mind while you work, and check your work against each one before you finish. The same list is repeated at the end of this prompt, with the file you must fill in (MISTAKES-CHECK.md). Without it, or with an item skipped or answered vaguely, your round fails before the tester sees it."
    echo; echo "$mlist"; echo; echo "---"; echo
  fi
  cat templates/WORKER-RULES.md
  # Gemini in edits mode and OpenCode cannot run commands: any attempt ends the run (seen 15 December 2026).
  # The one exception: on GitHub, a model named in GITHUB_WORKER_CHECKS may type wf-check (the owner's rule, 15 December 2026).
  if worker_runs_checks; then
    echo; echo "# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check"
    echo "Type exactly \`wf-check\` and nothing else: no options, no \`cd\`, no \`2>&1\`, nothing before or after it. Any other command (git, npm, a test, a script) ends your run at once and your work is lost."
    echo "wf-check copies the product folder as it is at that moment and runs the same checks the supervisor relies on: install, typecheck, lint, test (the senior tester's tests included) and build. They take a few minutes. If it prints \"Still running\", type \`wf-check\` again to wait for the result."
    echo "In a fix attempt, the hand-off note below tells you to list test files in .handoff/QUICK-TESTS.txt first: wf-check then runs only those tests (a quick check). This replaces rule 5 above. When your changes are written, run wf-check. Fix every failure your work causes and run it again, until it passes or what is left is not yours to fix. A failing test that a review below says is wrong: follow the review. Under \"Checks\" in REPORT.md, copy the result lines (the lines starting with - and RESULT) of your last wf-check run, and explain every failure that is left."
  elif [ "$TASK_WORKER" = opencode ] || { [ "$TASK_WORKER" = agy ] && [[ " ${AGY_ARGS_GOOGLE:-} ${AGY_ARGS_APIKEY:-} " == *" accept-edits "* ]]; }; then
    echo; echo "# IN THIS RUN YOU CANNOT RUN ANY COMMAND"
    echo "Not git (not even \`git status\`), not npm, not a test, not a script. Trying one ends your run at once and your work is lost. This replaces rule 5 above: do not run the checks. Read and write files only, then write both hand-off files. Under \"Checks\" in REPORT.md, list the checks you could not run; the supervisor runs them and gives you the exact errors."
  fi
  local here="$WT"; command -v cygpath >/dev/null && here="$(cygpath -m "$WT")"
  echo; echo "Product folder (the only place you may change): $PRODUCT"
  echo "Its full path: $here/$PRODUCT"
  echo; echo "Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with \"..\":"
  echo "- $here/.handoff/REPORT.md"
  echo "- $here/.handoff/LOGBOOK.md"
  [ -z "$mlist" ] || echo "- $here/.handoff/MISTAKES-CHECK.md (a third file, required: see the end of this prompt)"
  echo "Only if a file must be deleted or renamed, also save its old path, one per line and starting with $PRODUCT/, in $here/.handoff/DELETE.txt"
  if [ -n "$resume" ]; then
    echo; echo "---"; echo "# CONTINUE UNFINISHED WORK"
    echo "An earlier run of this task stopped before its report was saved. Its files are already in the product folder, untested. Do not start over: check every one against the brief, fix mistakes, add what is missing, then write both hand-off files. The log book must list all of these files as well as any you change now:"
    echo; git -C "$WT" status --porcelain -uall -- "$PRODUCT"
  fi
  if tester_report_only; then
    echo; echo "# A TESTER READS YOUR WORK"
    echo "After your round, a second model reads what you wrote, answers the quizzes without the key, and reports wrong facts, unclear steps, unsafe advice and broken rules to the supervisor. It changes nothing. Write so that a careful reader finds nothing to report."
  elif [ -n "$(senior_tester)" ]; then
    echo; echo "# TESTS BY THE SENIOR TESTER"
    echo "After your round, a senior tester writes extra tests in $PRODUCT/${TESTER_DIR:-tests/unit/senior}/$T/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing)."
  fi
  # Mistakes earlier tasks made (the owner's rule, 17 December 2026); not for lesson writing. Without Node (no ids),
  # the plain list as before.
  if [ -z "$mlist" ] && ! tester_report_only && [ -s "$PDIR/MISTAKES-TO-AVOID.md" ]; then
    echo; echo "---"; echo "# MISTAKES EARLIER TASKS MADE: AVOID THEM"; echo; sed '1,/^$/d' "$PDIR/MISTAKES-TO-AVOID.md"
  fi
  # A split task: scripts/split-build.sh puts each builder's role between these two lines.
  ! split_round || { echo; echo "<!-- part:begin -->"; echo "<!-- part:end -->"; }
  echo; echo "---"; echo "# YOUR TASK"; echo; cat "$TDIR/BRIEF.md"
  # Reviews and errors come before the long plan: some workers read only the first part of a long file at once.
  local s
  # A lesson round the tester sent back (wf.sh auto): its findings and draft edits come first.
  s=$(($1 - 1))
  if [ "$s" -ge 1 ] && [ -f "$TDIR/round-$s/TESTER-SENT-BACK" ]; then
    echo; echo "---"; echo "# THE TESTER SENT YOUR EARLIER WORK BACK (round $s)"
    echo "Your earlier work is already in the product folder. A tester read it and found the problems below. Fix every high and medium problem. The draft edits in SUGGESTED-CHANGES.md show the tester's proposal: apply a draft when it is right, or fix the problem in a better way; ignore a draft only when it is wrong, and say why in REPORT.md. In REPORT.md, list every problem number (P1, P2, ...) and what you did about it."
    echo "Fix only these problems (the owner's rule, 17 December 2026): do not rewrite or re-check lessons and parts that no problem names; they stay as they are. In LOGBOOK.md, list only the files you changed now."
    grep -qs '^RESULT: FAILED' "$TDIR/round-$s/PRECHECK.md" || echo "The automatic checks passed on that round."
    echo; cat "$TDIR/round-$s/FINDINGS.md" 2>/dev/null
    [ ! -s "$TDIR/round-$s/SUGGESTED-CHANGES.md" ] || { echo; echo "## SUGGESTED-CHANGES.md"; echo; cat "$TDIR/round-$s/SUGGESTED-CHANGES.md"; }
  fi
  for s in $(seq $(($1 - 1)) -1 1); do
    if grep -qs '^RESULT: FAILED' "$TDIR/round-$s/PRECHECK.md"; then
      echo; echo "---"; echo "# AUTOMATIC CHECKS FAILED ON YOUR EARLIER WORK (round $s)"
      echo "Your earlier work is already in the product folder. Fix the cause of every error below:"; echo
      cat "$TDIR/round-$s/PRECHECK.md"
      if tests_tester && [ -f "$TDIR/round-$s/FINDINGS.md" ] && [ ! -f "$TDIR/round-$s/REVIEW.md" ]; then
        echo; echo "---"; echo "# THE SENIOR TESTER'S FINDINGS ON YOUR EARLIER WORK (round $s)"
        echo "Fix every problem below that is real. Make every test in the tester's folder pass. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed. In REPORT.md, list every finding by its number and say what you did about it."; echo
        cat "$TDIR/round-$s/FINDINGS.md"
      fi
    fi
    if [ -f "$TDIR/round-$s/REVIEW.md" ]; then
      echo; echo "---"; echo "# REVIEW OF YOUR EARLIER WORK"
      echo "Your earlier work is already in the product folder. Fix every required change below. In REPORT.md, list every one of them by its number and say what you did about it. The round is not finished while one is missing."; echo
      cat "$TDIR/round-$s/REVIEW.md"; break
    fi
  done
  if [ -n "$2" ]; then
    echo; echo "---"; echo "# MERGE CONFLICTS TO RESOLVE"
    echo "Another approved task changed the same files. Keep both tasks' behaviour and remove all conflict markers in:"; echo "$2"
  fi
  echo; echo "---"; echo "# PROJECT PLAN (for context only; do only your own task)"; echo; cat "$PDIR/PLAN.md"
  [ -z "$mlist" ] || mistakes_end "$mlist"
}

# True when this round is built by several builders at once and a joining builder (scripts/split-build.sh): the task has
# their role files, runs on GitHub, and was never reviewed. Uses the variables of cmd_work.
split_round() {
  [ -n "${github:-}" ] && [ -s "$TDIR/PART-1.md" ] && ! compgen -G "$TDIR/round-*/REVIEW.md" >/dev/null
}

# The end of an app task's prompt: the whole list again and how to fill in MISTAKES-CHECK.md (the owner's rule, 18 December 2026).
mistakes_end() { # the numbered list
  local here="$WT"; command -v cygpath >/dev/null && here="$(cygpath -m "$WT")"
  echo; echo "---"; echo "# MISTAKES EARLIER TASKS MADE, AGAIN: CHECK YOUR WORK AGAINST EVERY ONE BEFORE YOU FINISH"; echo
  echo "$1"
  echo; echo "# MISTAKES-CHECK.md: REQUIRED, CHECKED BEFORE THE TESTER (ON GITHUB) OR BY THE REVIEWER"
  echo "Before you finish, save $here/.handoff/MISTAKES-CHECK.md next to REPORT.md and LOGBOOK.md. On GitHub a gate reads it as soon as you stop: if it is missing, skips an item, or an answer is vague, the round fails and goes back to you before the tester or the checks run. Elsewhere the reviewer checks it the same way."
  echo "One table row for EVERY item above, by its id, in this form:"
  echo; echo "| Item | Status | Proof or reason |"; echo "|---|---|---|"
  echo "| M1 | avoided | tests/e2e/expert.spec.ts: every locator uses getByRole or a test id scoped to its form; no fixed waits; wf-check run 4 passed the browser tests |"
  echo "| M2 | n/a | This task writes no data: it only adds a read-only help page, so two writers cannot meet |"
  echo; echo "Rules for each row:"
  echo "- Status is exactly \`avoided\` or \`n/a\`."
  echo "- \`avoided\`: say what you did for this item, and name the product file or test that shows it (its path from the product folder, for example src/modules/guides/prompts.ts), or a wf-check run that passed when the item is about the checks. The file must exist."
  echo "- \`n/a\`: say in a sentence why this task cannot make this mistake (what the task does not touch). \"Not relevant\" alone is not a reason."
  echo "- Answer each item for itself: the same text copied to several items, \"see above\" or \"same as M3\" fails."
  echo "- If checking an item shows you did make the mistake, fix the work first, then answer."
}

# True when this round runs on GitHub and its OpenCode model is named in GITHUB_WORKER_CHECKS: the worker may then run
# the product's checks with wf-check (scripts/worker-checks.sh). Uses the variables of cmd_work.
worker_runs_checks() {
  local w m
  [ -n "${github:-}" ] && [ "$TASK_WORKER" = opencode ] || return 1
  m="$(printf '%s' "${OPENCODE_MODEL:-}" | tr '[:upper:]' '[:lower:]')"
  for w in ${GITHUB_WORKER_CHECKS-deepseek}; do
    [ -n "$w" ] && [[ "$m" == *"$(printf '%s' "$w" | tr '[:upper:]' '[:lower:]')"* ]] && return 0
  done
  return 1
}

# True when this round runs on GitHub with a senior tester whose model is named in GITHUB_TESTER_CHECKS: the tester may
# then run wf-check after writing its tests (the owner's rule, 15 December 2026). Uses the variables of cmd_work.
tester_runs_checks() {
  local w m
  [ -n "${github:-}" ] || return 1
  tester_report_only && return 1
  m="$(senior_tester | tr '[:upper:]' '[:lower:]')"; [ -n "$m" ] || return 1
  for w in ${GITHUB_TESTER_CHECKS-deepseek}; do
    [ -n "$w" ] && [[ "$m" == *"$(printf '%s' "$w" | tr '[:upper:]' '[:lower:]')"* ]] && return 0
  done
  return 1
}

# Copies files the worker left unfinished to .wt/kept (not in git), before they are cleared. Leaves out ignored files such as .env.
keep_unfinished() { # label
  local f dest="$WT_ROOT/kept/$P-$T-$1-$(date '+%Y%m%d-%H%M%S')" kept=""
  while IFS= read -r -d '' f; do
    [ -f "$WT/$f" ] || continue
    mkdir -p "$dest/$(dirname "$f")" && cp "$WT/$f" "$dest/$f" && kept=1
  done < <(git -C "$WT" ls-files -z --modified --others --exclude-standard -- "$PRODUCT")
  [ -z "$kept" ] || echo "Unfinished files kept in ${dest#"$ROOT"/}"
}

# Workers cannot delete files, so they list them in .handoff/DELETE.txt. Removes only files that git tracks
# inside the product folder of the worker's own copy; the review sees every removal.
remove_listed() {
  local f
  [ -f "$WT/.handoff/DELETE.txt" ] || return 0
  while IFS= read -r f || [ -n "$f" ]; do
    f="${f%$'\r'}"; [ -n "$f" ] || continue
    if [[ "$f" == "$PRODUCT"/* && "$f" != *..* ]] && git -C "$WT" ls-files --error-unmatch -- ":(literal)$f" >/dev/null 2>&1 && [ -f "$WT/$f" ]; then
      rm -f -- "$WT/$f" && echo "Removed at the worker's request: $f"
    else echo "Not removed (not a tracked product file): $f"; fi
  done < "$WT/.handoff/DELETE.txt"
}

# Puts the worktree back to the last recorded commit and marks the run failed.
fail_round() { # reason
  keep_unfinished "round-$ROUND" >> "$RDIR/RUN.log" 2>&1
  git -C "$WT" merge --abort 2>/dev/null
  git -C "$WT" reset -q --hard "$START" && git -C "$WT" clean -fdq
  echo "FAILED: $1" >> "$RDIR/RUN.log"
  usage_note >&2
  lock; STATUS="failed"; PID=""; save_state
  commit_records "[$P/$T] round $ROUND: worker run failed"; unlock
  echo "--- last lines of $RDIR/RUN.log ---" >&2; tail -n 20 "$RDIR/RUN.log" >&2
  die "$1"
}

cmd_work() {
  [ $# -ge 2 ] || die "Usage: work <project> <task> [--worker NAME] [--model MODEL] [--extra] [--resume KEPT-FOLDER] [--github]"
  set_paths "$1" "$2"; shift 2
  local extra="" pick="" pickmodel="" resume="" github="" dep deps base before lines conflicts="" outside adapter code leftovers
  while [ $# -gt 0 ]; do
    case "$1" in
      --worker) pick="${2:-}"; shift 2 || die "--worker needs a name" ;;
      --model) pickmodel="${2:-}"; shift 2 || die "--model needs a name" ;;
      --extra) extra=1; shift ;;
      --github) github=1; shift ;;
      --resume) resume="${2:-}"; shift 2 || die "--resume needs a folder"
        [[ "$resume" == .wt/kept/"$P-$T"-* && "$resume" != *..* ]] && [ -d "$resume/$PRODUCT" ] || die "Not a kept folder of this task: $resume" ;;
      *) die "Unknown option $1" ;;
    esac
  done

  # Checks before any work starts
  grep -q '^STATUS: READY' "$PDIR/ACCOUNTS.md" || die "Accounts are not confirmed yet. See $PDIR/ACCOUNTS.md"
  [ ! -f "$TDIR/REMOTE-AGENT" ] || die "$T is the Antigravity agent's task ($TDIR/REMOTE-AGENT): the PC does not start it. Remove that file only on the owner's word."
  grep -q 'FILL-IN' "$PDIR/PLAN.md" "$TDIR/BRIEF.md" && die "PLAN.md or BRIEF.md still has FILL-IN parts."
  deps="$(sed -n 's/^Depends on: *//p' "$TDIR/BRIEF.md" | head -n 1 | tr ',' ' ' | tr -d '\r')"
  for dep in $deps; do
    [ "$dep" = none ] && continue
    [ -d "$PDIR/tasks/$dep" ] || die "Depends on unknown task '$dep'."
    load_state "$PDIR/tasks/$dep"; [ "$STATUS" = approved ] || die "Task '$dep' must be approved first."
  done

  lock
  load_state "$TDIR"
  case "$STATUS" in
    approved) die "Task is already approved. Make a new task for further changes." ;;
    review) die "Round $ROUND is waiting for review." ;;
    running) [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null && die "A worker is already on this task." ;;
    github) die "Round $ROUND is running on GitHub. Bring it back with: bash scripts/wf.sh collect $P $T --wait" ;;
  esac
  [ "$FAILED_REVIEWS" -ge "$MAX_REVIEWS" ] && [ -z "$extra" ] &&
    die "Sent back $FAILED_REVIEWS times. Ask the user what to do; add --extra to allow one more round."
  # A task keeps its worker and model for every round unless told otherwise.
  [ -n "$pick" ] && [ "$pick" != "$TASK_WORKER" ] && TASK_MODEL=""
  TASK_WORKER="${pick:-${TASK_WORKER:-$WORKER}}"; valid_name "$TASK_WORKER"
  TASK_MODEL="${pickmodel:-$TASK_MODEL}"
  [[ "$TASK_MODEL" =~ ^[A-Za-z0-9._/:-]*$ ]] || die "Not a model name: $TASK_MODEL"
  if [ -n "$TASK_MODEL" ]; then
    if [ "$TASK_WORKER" = opencode ]; then OPENCODE_MODEL="$TASK_MODEL"; else WORKER_MODEL="$TASK_MODEL"; fi
  fi
  adapter="$ROOT/scripts/workers/$TASK_WORKER.sh"
  [ -f "$adapter" ] || die "No worker file scripts/workers/$TASK_WORKER.sh"
  if [ -n "$github" ]; then
    [ "$TASK_WORKER" = opencode ] || die "Only the opencode worker can run on GitHub."
    [ -z "$resume" ] || die "--resume works only on this computer."
    [ -f "$ROOT/.github/workflows/opencode-round.yml" ] || die "The GitHub workflow file is missing. Pull main first."
  fi
  ROUND=$((ROUND + 1)); STATUS="running"; PID=$$
  RDIR="$TDIR/round-$ROUND"; mkdir -p "$RDIR"; save_state
  commit_records "[$P/$T] round $ROUND: started ($TASK_WORKER)" || die "Could not commit records."
  base="$(git rev-parse HEAD)"
  sync_task # GitHub may have moved the task on (gh-records) since this computer last had it
  if [ ! -d "$WT" ]; then
    git worktree prune
    if git show-ref -q --verify "refs/heads/$BRANCH"; then git worktree add -q "$WT" "$BRANCH"
    else git worktree add -q -b "$BRANCH" "$WT" "$base"; fi || die "Could not create the worker's folder."
  fi
  unlock

  # Start clean from the last recorded commit, with other approved tasks merged in
  keep_unfinished "before-round-$ROUND"
  git -C "$WT" merge --abort 2>/dev/null
  git -C "$WT" reset -q --hard && git -C "$WT" clean -fdq
  START="$(git -C "$WT" rev-parse HEAD)"
  if ! git -C "$WT" merge -q --no-edit "$base" >/dev/null 2>&1; then
    conflicts="$(git -C "$WT" diff --name-only --diff-filter=U)"
    [ -n "$conflicts" ] || fail_round "Could not bring in the other approved tasks."
  fi
  # This round's changes are counted from here, so merged work of other tasks is not shown as this task's
  before="$(git -C "$WT" rev-parse HEAD)"; [ -z "$conflicts" ] || before="$base"
  if [ -n "$resume" ]; then cp -r "$resume/$PRODUCT/." "$WT/$PRODUCT/" || fail_round "Could not bring back the kept files."; fi
  rm -rf "$WT/.handoff"; mkdir -p "$WT/.handoff"
  build_prompt "$ROUND" "$conflicts" > "$WT/.handoff/PROMPT.md"
  cp "$WT/.handoff/PROMPT.md" "$RDIR/PROMPT.md"
  # The ids the gate checks MISTAKES-CHECK.md against (same list as in the prompt).
  local ml; ml="$(mistakes_list)"; [ -z "$ml" ] || echo "$ml" > "$WT/.handoff/MISTAKES-LIST.md"
  # OpenCode sends what it reads to outside models, so it never gets the keys.
  if [ "$TASK_WORKER" = opencode ]; then rm -f "$WT/$PRODUCT/.env"
  elif [ -f "$PRODUCT/.env" ]; then cp "$PRODUCT/.env" "$WT/$PRODUCT/.env"; fi
  if [ -n "$github" ]; then start_on_github; return; fi

  say "$P/$T round $ROUND: $TASK_WORKER is working. Live log: $RDIR/RUN.log"
  local m="${WORKER_MODEL:-default}"; [ "$TASK_WORKER" = opencode ] && m="${OPENCODE_MODEL:-opencode-go/glm-5.3}"
  echo "Worker: $TASK_WORKER  Model: $m  Started: $(now)" > "$RDIR/RUN.log"
  ( cd "$WT" && export WORKER_MODEL WORKER_TIMEOUT GEMINI_AUTH AGY_ARGS_GOOGLE AGY_ARGS_APIKEY OPENCODE_MODEL OPENCODE_VARIANT &&
    WF_ROOT="$ROOT" WF_RUN="$P-$T-round-$ROUND" bash "$adapter" ) >> "$ROOT/$RDIR/RUN.log" 2>&1 < /dev/null
  code=$?
  echo "Finished: $(now)  Exit code: $code" >> "$RDIR/RUN.log"

  # Keep whatever the worker wrote, even if the run is rejected below
  [ -s "$WT/.handoff/REPORT.md" ] && cp "$WT/.handoff/REPORT.md" "$RDIR/REPORT.md"
  [ -s "$WT/.handoff/LOGBOOK.md" ] && cp "$WT/.handoff/LOGBOOK.md" "$RDIR/LOGBOOK.md"
  [ "$code" -eq 0 ] || fail_round "The worker stopped with exit code $code."
  [ -f "$RDIR/REPORT.md" ] || fail_round "The worker did not write its report."
  [ -f "$RDIR/LOGBOOK.md" ] || fail_round "The worker did not write its log book."
  if [ -n "$conflicts" ]; then
    while IFS= read -r dep; do
      [ -f "$WT/$dep" ] && grep -qE '^(<<<<<<<|>>>>>>>) ' "$WT/$dep" && fail_round "Conflict markers remain in $dep."
    done <<< "$conflicts"
  fi

  remove_listed >> "$RDIR/RUN.log" 2>&1

  # Only the product folder is accepted. Anything else is thrown away and noted.
  git -C "$WT" add -A -- "$PRODUCT" || fail_round "Could not record the changes."
  leftovers="$(git -C "$WT" status --porcelain | grep -vE '^[MADRCT]  ' || true)"
  if ! git -C "$WT" diff --cached --quiet || git -C "$WT" rev-parse -q --verify MERGE_HEAD >/dev/null; then
    git -C "$WT" commit -q --author="$TASK_WORKER worker <$TASK_WORKER@agent-workflow.local>" \
      -m "[$P/$T] round $ROUND: work by $TASK_WORKER" || fail_round "Could not commit the changes."
  fi
  finish_round
  # Lessons and other report-only tasks: the tester and the automatic checks run on GitHub, not here.
  if tester_report_only; then cmd_test-github "$P" "$T"; fi
}

# Records a finished round for review. Uses the variables of cmd_work or cmd_collect.
finish_round() {
  outside="$(git -C "$WT" diff --name-only "$base...HEAD" -- . ":(exclude)$PRODUCT")"
  [ -z "$outside" ] || fail_round "The worker changed files outside the product folder: $outside"
  [ -z "$leftovers" ] || { echo "Discarded changes outside the product folder:"; echo "$leftovers"; } >> "$RDIR/RUN.log"
  git -C "$WT" reset -q --hard && git -C "$WT" clean -fdq

  COMMIT="$(git -C "$WT" rev-parse --short HEAD)"
  {
    echo "# What git recorded, round $ROUND"; echo
    echo "Made by git, not by the worker, so it can be checked against LOGBOOK.md."; echo
    echo "Commit: \`$COMMIT\`"; echo; echo '## Files changed by this task so far'; echo; echo '```'
    git -C "$WT" diff --stat=120 "$base...HEAD"; echo '```'; echo
    echo '## Exact changes in this round'; echo; echo '````diff'
    git -C "$WT" diff "$before" HEAD -- "$PRODUCT" | head -n 3000; echo '````'
    lines="$(git -C "$WT" diff "$before" HEAD -- "$PRODUCT" | wc -l)"
    [ "$lines" -le 3000 ] || { echo; echo "Cut off after 3000 of $lines lines. See the rest with: git show $COMMIT"; }
  } > "$RDIR/CHANGES.md"

  usage_note
  lock; STATUS="review"; PID=""; save_state
  commit_records "[$P/$T] round $ROUND: report and log book"; unlock
  say "$P/$T round $ROUND is ready for review."
  echo "BRIEF:    $TDIR/BRIEF.md"
  echo "ROUND:    $RDIR"
  echo "WORKTREE: .wt/$P-$T/$PRODUCT"
  echo "WRITE REVIEW TO: $RDIR/REVIEW.md"
}

# Sends the prepared round to GitHub, where .github/workflows/opencode-round.yml runs the worker and the checks.
# Uses the variables of cmd_work. Bring the result back with "collect".
start_on_github() { # optional: "done" when the worker already ran on this computer (test-github)
  local b="cloud/$P/$T/r$ROUND" idx tree start f blob v files="PROMPT.md job.env" fromhere="${1:-}" oops=fail_round
  [ -z "$fromhere" ] || oops=die
  for v in "$OPENCODE_VARIANT" "$WORKER_TIMEOUT"; do [[ "$v" =~ ^[A-Za-z0-9._-]*$ ]] || "$oops" "Bad setting value: '$v'"; done
  [[ "${OPENCODE_ESCALATE_MODEL:-}${OPENCODE_ESCALATE_MODEL_DEEPSEEK:-}" =~ ^[A-Za-z0-9._/:-]*$ && "${OPENCODE_VARIANTS:-}" =~ ^[A-Za-z0-9._/:=\ -]*$ ]] || "$oops" "Bad OPENCODE_ESCALATE_MODEL or OPENCODE_VARIANTS."
  [[ "${ESCALATE_AFTER:-3}" =~ ^[1-3]$ ]] || "$oops" "Bad ESCALATE_AFTER (1 to 3): '${ESCALATE_AFTER:-}'"
  [[ "${ESCALATE_ON:-yes}" =~ ^(yes|no)$ ]] || "$oops" "Bad ESCALATE_ON (yes or no): '${ESCALATE_ON:-}'"
  [[ "${TESTER_FIXES:-no}" =~ ^(yes|no)$ ]] || "$oops" "Bad TESTER_FIXES (yes or no): '${TESTER_FIXES:-}'"
  for v in "$(senior_tester)" "${TESTER_DIR:-}"; do [[ "$v" =~ ^[A-Za-z0-9._/:-]*$ && "$v" != *..* ]] || "$oops" "Bad tester setting: '$v'"; done
  [ -z "${conflicts:-}" ] || "$oops" "This round has merge conflicts to resolve. Run it on this computer (without --github)."
  git -C "$WT" cat-file -e "HEAD:.github/workflows/opencode-round.yml" 2>/dev/null || "$oops" "The worker's copy has no GitHub workflow file."
  {
    echo "P=$P"; echo "T=$T"; echo "ROUND=$ROUND"; echo "PRODUCT=$PRODUCT"
    echo "MODEL=${OPENCODE_MODEL:-opencode-go/glm-5.3}"; echo "VARIANT=$(variant_for "${OPENCODE_MODEL:-opencode-go/glm-5.3}")"; echo "TIMEOUT=${WORKER_TIMEOUT:-45m}"
    echo "TESTER=$(senior_tester)"; echo "TESTER_VARIANT=$(variant_for "$(senior_tester)")"; echo "TESTER_DIR=${TESTER_DIR:-tests/unit/senior}"
    # ESCALATE_AFTER attempts by the worker model in the loop (2 from 18 December 2026). Then, with ESCALATE_ON=yes, one
    # attempt by a stronger model (the owner's rule, 16 December 2026; a worker on DeepSeek's own API uses
    # OPENCODE_ESCALATE_MODEL_DEEPSEEK); with ESCALATE_ON=no (the owner's rule, 18 December 2026, 06:08 UTC) the review.
    local esc="${OPENCODE_ESCALATE_MODEL:-}"
    [[ "${OPENCODE_MODEL:-}" != deepseek/* ]] || esc="${OPENCODE_ESCALATE_MODEL_DEEPSEEK:-}"
    [ "${ESCALATE_ON:-yes}" != no ] || esc=""
    # TESTER_FIXES=yes (the owner's rule, 20 December 2026: "DeepSeek builds once"): one build, no second worker try
    # and no stronger model; if the build fails its checks, the senior tester fixes the code (TESTER_FIX=yes, only for a
    # tester that writes tests), then the review. A task with OLD-LOOP in its folder keeps the old loop.
    if [ -z "$fromhere" ] && [ "${TESTER_FIXES:-no}" = yes ] && [ ! -f "$TDIR/OLD-LOOP" ]; then
      echo "ESCALATE_AFTER=1"
      [ -z "$(senior_tester)" ] || tester_report_only || echo "TESTER_FIX=yes"
    elif [ -z "$fromhere" ]; then
      [ -z "$esc" ] || { echo "ESCALATE=$esc"; echo "ESCALATE_VARIANT=$(variant_for "$esc")"; }
      echo "ESCALATE_AFTER=${ESCALATE_AFTER:-3}"
    fi
    echo "CHECKS=$(worker_runs_checks && echo yes || echo no)"
    echo "TESTER_CHECKS=$(tester_runs_checks && echo yes || echo no)"
    echo "TESTER_MODE=$(tester_report_only && echo report || echo tests)"
    echo "WORKER=$([ -n "$fromhere" ] && echo done || echo opencode)"
    # The automatic loop on GitHub (the owner's rule, 15 December 2026): failed checks or tester tests go back to the
    # worker there, up to ESCALATE_AFTER attempts (2 from 18 December 2026), and a worker that stops is restarted up to 3
    # times, all without Claude.
    echo "AUTO=$([ -n "$fromhere" ] && echo no || echo yes)"
  } > "$WT/.handoff/job.env"
  [ -z "$fromhere" ] || files="$files REPORT.md LOGBOOK.md CHANGED.txt"
  if [ -z "$fromhere" ] && split_round; then
    DISPATCH="$(on_runner && echo yes)" bash "$ROOT/scripts/split-build.sh" start "$WT" "$TDIR" "$ROUND" >> "$RDIR/RUN.log" 2>&1 || "$oops" "The builders could not be started."
    sent_to_github "$b/start (after the builders' parts, $b-p1 and so on)"; return
  fi
  # The start commit is the worker's copy plus its two hand-off files. The task branch itself does not move.
  idx="$WT_ROOT/github-index-$$"; rm -f "$idx"
  GIT_INDEX_FILE="$idx" git -C "$WT" read-tree HEAD || "$oops" "Could not prepare the upload."
  # A round finished on this computer may come from a task branch that does not have the newest workflow yet. GitHub
  # runs the workflow and its scripts from the uploaded commit, so they are taken from main here (the work is not changed).
  if [ -n "$fromhere" ]; then
    for f in .github scripts templates; do
      GIT_INDEX_FILE="$idx" git -C "$WT" rm -r -q --cached --ignore-unmatch -- "$f" &&
        GIT_INDEX_FILE="$idx" git -C "$WT" read-tree --prefix="$f/" "$(git rev-parse HEAD):$f" || "$oops" "Could not prepare the upload."
    done
    blob="$(git rev-parse HEAD:workflow.conf)" &&
      GIT_INDEX_FILE="$idx" git -C "$WT" update-index --add --cacheinfo "100644,$blob,workflow.conf" || "$oops" "Could not prepare the upload."
  fi
  [ -n "$fromhere" ] || [ ! -s "$WT/.handoff/MISTAKES-LIST.md" ] || files="$files MISTAKES-LIST.md"
  for f in $files; do
    blob="$(git -C "$WT" hash-object -w ".handoff/$f")" &&
      GIT_INDEX_FILE="$idx" git -C "$WT" update-index --add --cacheinfo "100644,$blob,.handoff/$f" || "$oops" "Could not prepare the upload."
  done
  tree="$(GIT_INDEX_FILE="$idx" git -C "$WT" write-tree)"; rm -f "$idx"
  start="$(git -C "$WT" -c user.name="Agent Workflow" -c user.email="agent-workflow@localhost" commit-tree "$tree" -p HEAD -m "[$P/$T] round $ROUND: start on GitHub")" ||
    "$oops" "Could not prepare the upload."
  git -C "$WT" push -q origin ":refs/heads/$b/result" 2>/dev/null
  git -C "$WT" push -q --force origin "$start:refs/heads/$b/start" || "$oops" "Upload to GitHub failed."
  # Pushes made on GitHub with its own token start no workflow, so start this one by hand.
  if on_runner; then gh workflow run opencode-round.yml --ref "$b/start" >/dev/null 2>&1 || ring "Could not start $P/$T round $ROUND on GitHub."; fi
  sent_to_github "$b/start"
}
sent_to_github() { # branch; the records of a round that was just sent. Uses the variables of start_on_github
  { echo "BASE=$base"; echo "BEFORE=$before"; echo "START=$START"; echo "SENT=\"$(now)\""; echo "AUTO=$([ -n "$fromhere" ] && echo no || echo yes)"; } > "$(notes_file)"
  push_task
  echo "Sent to GitHub: $(now). Branch: $1" >> "$RDIR/RUN.log"
  lock; STATUS="github"; PID=""; save_state
  commit_records "[$P/$T] round $ROUND: sent to GitHub"; unlock
  say "$P/$T round $ROUND is running on GitHub ($(git remote get-url origin | sed 's/\.git$//')/actions)."
  say "Bring it back with: bash scripts/wf.sh collect $P $T --wait"
}

# Sends a round that the worker finished on this computer to GitHub, where a report-only tester (SENIOR-TESTER with
# "report-only" on its second line) reads it and writes FINDINGS.md, and the automatic checks run. Nothing is checked
# on this computer (the owner's rule for academy lessons, 15 December 2026). "work" runs it by itself after such a
# round; run it by hand for a round that finished before. Bring the result back with "collect", then send it for review.
cmd_test-github() {
  [ $# -eq 2 ] || die "Usage: test-github <project> <task>"
  set_paths "$1" "$2"; load_state "$TDIR"
  local base before START conflicts="" f
  [ "$STATUS" = review ] || die "There is no finished round waiting for its tester (status: $STATUS)."
  tester_report_only || die "This task has no report-only tester (line 2 of $TDIR/SENIOR-TESTER must be: report-only)."
  [ -f "$ROOT/.github/workflows/opencode-round.yml" ] || die "The GitHub workflow file is missing. Pull main first."
  [ ! -f "$(notes_file)" ] || die "This task already has upload notes: $(notes_file)"
  RDIR="$TDIR/round-$ROUND"
  for f in PROMPT.md REPORT.md LOGBOOK.md; do [ -s "$RDIR/$f" ] || die "Round $ROUND has no $f."; done
  [ -z "$(git -C "$WT" status --porcelain -- "$PRODUCT")" ] || die "The worker's copy has uncommitted changes."
  base="$(git rev-parse HEAD)"
  # The round's own changes start before its work commit (if the worker changed anything).
  before="$(git -C "$WT" rev-parse HEAD)"
  if git -C "$WT" log -1 --format=%s | grep -qF "[$P/$T] round $ROUND: work by"; then before="$(git -C "$WT" rev-parse HEAD^)"; fi
  START="$before"
  rm -rf "$WT/.handoff"; mkdir -p "$WT/.handoff"
  for f in PROMPT.md REPORT.md LOGBOOK.md; do cp "$RDIR/$f" "$WT/.handoff/$f"; done
  # The files this task changed so far; those of this round are marked, so the tester reads them first.
  {
    echo "Changed in this round:"; git -C "$WT" diff --name-only "$before" HEAD -- "$PRODUCT"
    echo; echo "Changed by this task in earlier rounds:"
    git -C "$WT" diff --name-only "$base...HEAD" -- "$PRODUCT" | grep -vxF -f <(git -C "$WT" diff --name-only "$before" HEAD -- "$PRODUCT"; echo /)
  } > "$WT/.handoff/CHANGED.txt"
  OPENCODE_MODEL="$(senior_tester)"
  start_on_github done
}

# Runs a report-only task (academy lessons) from start to finish with no Claude use (the owner's rule, 15 December 2026):
# Gemini works here, the tester and the checks run on GitHub (test-github), and the round is collected. A round with
# failed checks or TESTER-VERDICT: FAIL goes straight back to Gemini with the findings and the tester's draft edits,
# up to 3 times; a worker run that fails or stalls is restarted (with its unfinished files) up to 3 times. It stops
# when a round passes, or after the third send-back, and says the task is ready for the cloud review.
cmd_auto() {
  [ $# -eq 2 ] || die "Usage: auto <project> <task>"
  set_paths "$1" "$2"
  tester_report_only || die "auto is for report-only tester tasks (line 2 of $TDIR/SENIOR-TESTER: report-only)."
  [ ! -f "$TDIR/REMOTE-AGENT" ] || die "$T is the Antigravity agent's task ($TDIR/REMOTE-AGENT): the PC does not start it. Remove that file only on the owner's word."
  local wf="$ROOT/scripts/wf.sh" restarts=0 rd kept wait="${WF_AUTO_COLLECT_WAIT:-180}"
  while true; do
    load_state "$TDIR"; rd="$TDIR/round-$ROUND"
    case "$STATUS" in
      approved) say "$P/$T is approved."; return 0 ;;
      github)
        if records_on_github; then
          # GitHub collects the round and decides (gh-records); wait for its records on main, with plain sleeps.
          local end=$((SECONDS + wait * 60)) s=github
          while [ "$s" = github ]; do
            [ "$SECONDS" -lt "$end" ] || die "GitHub did not finish round $ROUND within $wait minutes. Run auto again later, or report it."
            sleep 60; git fetch -q origin main 2>/dev/null || continue
            s="$(git show "FETCH_HEAD:$TDIR/state" 2>/dev/null | sed -n 's/^STATUS="\(.*\)"$/\1/p')"; s="${s:-github}"
          done
          lock; sync_main || { unlock; die "Could not take in GitHub's records. Pull main, then run auto again."; }; unlock
          load_state "$TDIR"; [ "$STATUS" != github ] || die "Could not take in GitHub's records. Pull main, then run auto again."
          if [ "$STATUS" = review ]; then say "Round $ROUND passed (or used its 3 send-backs) and was sent for the cloud review on GitHub."; return 0; fi
          continue
        fi
        bash "$wf" collect "$P" "$T" --wait "$wait" || die "GitHub did not finish round $ROUND within $wait minutes. Run auto again later, or report it." ;;
      review)
        [ ! -f "$rd/REVIEW.md" ] || die "Round $ROUND already has a review. Run verdict."
        [ ! -f "$rd/REVIEW-REQUEST.md" ] || { say "Round $ROUND is with the cloud review."; return 0; }
        if [ ! -f "$rd/PRECHECK.md" ] && [ ! -f "$rd/FINDINGS.md" ]; then bash "$wf" test-github "$P" "$T" || die "Could not send round $ROUND to GitHub."; continue; fi
        lesson_decide && continue
        if [ -n "$LESSON_FAIL" ]; then say "Round $ROUND: $LESSON_FAIL, after 3 send-backs by the tester. Ready for the cloud review: bash scripts/cloud-review.sh send $P $T"
        else say "Round $ROUND passed the tester and the checks. Ready for the cloud review: bash scripts/cloud-review.sh send $P $T"; fi
        return 0 ;;
      running)
        { [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; } && die "A worker is already on this task."
        lock; STATUS="failed"; save_state; unlock ;;
      failed)
        restarts=$((restarts + 1))
        [ "$restarts" -le 3 ] || die "The worker failed or stalled 3 times in a row. See $rd/RUN.log; report it to the supervisor."
        # shellcheck disable=SC2012
        kept="$(ls -dt "$WT_ROOT/kept/$P-$T-round-$ROUND-"* 2>/dev/null | head -n 1)"
        say "The worker run of round $ROUND failed or stalled. Restart $restarts of 3${kept:+, with its unfinished files}."
        if [ -n "$kept" ]; then bash "$wf" work "$P" "$T" --resume ".wt/kept/$(basename "$kept")"; else bash "$wf" work "$P" "$T"; fi ;;
      *) bash "$wf" work "$P" "$T" || { load_state "$TDIR"; [ "$STATUS" = failed ] || die "The worker could not start (see above)."; } ;;
    esac
  done
}

# Records on this computer a round that was started on GitHub from a cloud session, while this computer was away
# (the owner's request, 15 December 2026). Run it after "verdict" sent the task back. It does what "work --github"
# would have recorded: the round's state, its PROMPT.md, the worker's copy at the uploaded commit and the upload notes,
# so that "collect" then works as usual. It checks that the upload continues this task's own branch.
cmd_adopt-github() {
  [ $# -eq 2 ] || die "Usage: adopt-github <project> <task>"
  set_paths "$1" "$2"; load_state "$TDIR"
  [ "$STATUS" = changes ] || [ "$STATUS" = conflict ] || die "Run verdict first. This task is not waiting for its next round (status: $STATUS)."
  local r=$((ROUND + 1)) b ref start before first base v
  b="cloud/$P/$T/r$r"; ref="refs/github-starts/$P/$T"
  [ ! -f "$(notes_file)" ] || die "This task already has upload notes: $(notes_file)"
  git fetch -q origin "+refs/heads/$b/start:$ref" || die "There is no round $r of this task on GitHub ($b/start)."
  start="$(git rev-parse "$ref")"; before="$(git rev-parse "$start^")"
  for v in "P=$P" "T=$T" "ROUND=$r"; do
    git show "$start:.handoff/job.env" | tr -d '\r' | grep -qx "$v" || die "The upload on GitHub is not round $r of $P/$T."
  done
  git show "$start:.handoff/PROMPT.md" > /dev/null 2>&1 || die "The upload on GitHub has no PROMPT.md."
  first="$(git rev-parse "$before^1")"
  [ "$first" = "$(git rev-parse "$BRANCH")" ] || die "The upload does not continue this task's branch ($BRANCH). Ask before going on."
  base="$(git rev-parse -q --verify "$before^2" || echo "$before")"
  git diff --quiet "$start^" "$start" -- . ':(exclude).handoff' || die "The upload changes more than its hand-off files."
  lock
  if [ ! -d "$WT" ]; then git worktree prune; git worktree add -q "$WT" "$BRANCH" || die "Could not create the worker's folder."; fi
  keep_unfinished "before-round-$r"
  git -C "$WT" merge --abort 2>/dev/null
  git -C "$WT" reset -q --hard && git -C "$WT" clean -fdq
  git -C "$WT" merge -q --ff-only "$before" || die "Could not move the worker's copy to the uploaded commit."
  RDIR="$TDIR/round-$r"; mkdir -p "$RDIR"
  git show "$start:.handoff/PROMPT.md" > "$RDIR/PROMPT.md"
  {
    echo "Worker: opencode  Model: $(git show "$start:.handoff/job.env" | sed -n 's/^MODEL=//p' | tr -d '\r')"
    echo "Started on GitHub from a cloud session: $(git log -1 --format=%ci "$start"). Branch: $b/start"
    echo "Recorded on this computer: $(now)"
  } > "$RDIR/RUN.log"
  { echo "BASE=$base"; echo "BEFORE=$before"; echo "START=$first"; echo "SENT=\"$(git log -1 --format=%ci "$start")\""; } > "$(notes_file)"
  TASK_WORKER=opencode; TASK_MODEL="$(git show "$start:.handoff/job.env" | sed -n 's/^MODEL=//p' | tr -d '\r')"
  ROUND=$r; STATUS="github"; PID=""; save_state
  commit_records "[$P/$T] round $r: started on GitHub from a cloud session, recorded here"; unlock
  say "$P/$T round $r is recorded as running on GitHub. Bring it back with: bash scripts/wf.sh collect $P $T --wait"
}

# Brings back a round that ran on GitHub and records it like a round run here.
cmd_collect() {
  [ $# -ge 2 ] || die "Usage: collect <project> <task> [--wait [MINUTES]]"
  set_paths "$1" "$2"; shift 2
  local wait=0 bad base before START outside leftovers lines code res work b f text BASE BEFORE SENT AUTO=""
  if [ "${1:-}" = --wait ]; then wait="${2:-90}"; [[ "$wait" =~ ^[0-9]+$ ]] || die "--wait takes minutes."; fi
  load_state "$TDIR"
  [ "$STATUS" = github ] || die "This task has no round running on GitHub (status: $STATUS)."
  # Notes of a round sent before they were kept in git are moved in, or rebuilt from the round's start commit.
  [ -f "$(notes_file)" ] || [ ! -f "$WT_ROOT/github/$P-$T.env" ] || mv "$WT_ROOT/github/$P-$T.env" "$(notes_file)"
  [ -f "$(notes_file)" ] || notes_from_start || die "The upload notes for this round are missing ($(notes_file))."
  # shellcheck disable=SC1090
  source "$(notes_file)"; base="$BASE"; before="$BEFORE"; START="${START:-$before}"
  ensure_worktree "$START" || die "Could not make the worker's copy ($WT)."
  mkdir -p "$WT_ROOT/github"
  RDIR="$TDIR/round-$ROUND"; b="cloud/$P/$T/r$ROUND"
  local end=$((SECONDS + wait * 60))
  # Each task gets its own ref, so two rounds collected at once cannot mix up their results.
  until git fetch -q origin "+refs/heads/$b/result:refs/github-results/$P/$T" 2>/dev/null; do
    [ "$SECONDS" -lt "$end" ] || die "GitHub has not finished round $ROUND yet. See $(git remote get-url origin | sed 's/\.git$//')/actions"
    sleep 60
  done
  res="$(git rev-parse "refs/github-results/$P/$T")"; work="$(git rev-parse "$res^")"
  # A test-github round already has the worker's commit here; GitHub's tester commit then sits on top of it.
  [ "$work" = "$before" ] || [ "$(git rev-parse "$work^")" = "$before" ] ||
    { [ "$(git rev-parse "$work^")" = "$(git -C "$WT" rev-parse HEAD)" ] && [ "$(git rev-parse "$work^^")" = "$before" ]; } ||
    die "The result on GitHub does not belong to this round."
  rm -f "$(notes_file)" # the round is back: its notes go with the next commit of records
  for f in RUN.log REPORT.md LOGBOOK.md MISTAKES-CHECK.md GATE.md PRECHECK.md FINDINGS.md SUGGESTED-CHANGES.md TESTER-GUARD.md FINDINGS-BEFORE-FIX.md EXIT; do
    git cat-file -e "$res:.github-round/$f" 2>/dev/null || continue
    case "$f" in
      RUN.log) { echo "--- run on GitHub ---"; git show "$res:.github-round/$f"; } >> "$RDIR/RUN.log" ;;
      EXIT) code="$(git show "$res:.github-round/$f" | tr -dc '0-9')" ;;
      *) git show "$res:.github-round/$f" > "$WT_ROOT/github/$P-$T.$f" ;;
    esac
  done
  [[ "${code:-}" =~ ^[0-9]+$ ]] || code=1
  echo "Collected: $(now)" >> "$RDIR/RUN.log"
  for f in REPORT.md LOGBOOK.md MISTAKES-CHECK.md GATE.md FINDINGS.md SUGGESTED-CHANGES.md TESTER-GUARD.md FINDINGS-BEFORE-FIX.md; do [ -s "$WT_ROOT/github/$P-$T.$f" ] && mv "$WT_ROOT/github/$P-$T.$f" "$RDIR/$f"; done
  git -C "$WT" merge --abort 2>/dev/null
  if [ "$code" -ne 0 ] || [ ! -f "$RDIR/REPORT.md" ] || [ ! -f "$RDIR/LOGBOOK.md" ]; then
    # Leave the unfinished files as uncommitted changes, so fail_round keeps a copy for --resume.
    git -C "$WT" reset -q --hard "$before" && git -C "$WT" clean -fdq
    [ "$work" = "$before" ] || { git -C "$WT" checkout -q "$work" -- "$PRODUCT" && git -C "$WT" reset -q; }
    [ "$code" -eq 0 ] || fail_round "The worker stopped with exit code $code."
    [ -f "$RDIR/REPORT.md" ] || fail_round "The worker did not write its report."
    fail_round "The worker did not write its log book."
  fi
  git -C "$WT" reset -q --hard "$work" && git -C "$WT" clean -fdq
  leftovers=""
  finish_round
  if [ -f "$WT_ROOT/github/$P-$T.PRECHECK.md" ]; then
    mv "$WT_ROOT/github/$P-$T.PRECHECK.md" "$RDIR/PRECHECK.md"
    lock
    bad=""; grep -q '^RESULT: FAILED' "$RDIR/PRECHECK.md" && bad=1
    # With a senior tester, the supervisor reads the failures with the tester's findings and instructs the worker.
    # A tester that writes tests (app tasks; the owner's rule of 15 December 2026, to save Claude usage): failed checks
    # and the tester's findings go straight back to the worker in rounds 1 and 2; Claude reviews once, at the end.
    # After the automatic loop (AUTO=yes) the worker has had its attempts on GitHub, so a failure goes to the review.
    if [ -n "$bad" ] && [ "$AUTO" != yes ] && [ -z "$(senior_tester)" ] && ! reviewer_finishes; then STATUS="changes"; FAILED_REVIEWS=$((FAILED_REVIEWS + 1)); save_state; fi
    commit_records "[$P/$T] round $ROUND: automatic checks on GitHub $([ -n "$bad" ] && echo failed || echo passed)"; unlock
    grep -E '^- |^RESULT' "$RDIR/PRECHECK.md"
    if [ "$STATUS" = changes ]; then say "The automatic checks failed, so the round goes back to the worker: bash scripts/wf.sh work $P $T --github"
    elif [ -n "$bad" ] && [ "$AUTO" = yes ]; then say "The automatic checks still failed after the automatic attempts on GitHub. Send it for review."
    elif [ -n "$bad" ] && [ -n "$(senior_tester)" ]; then say "The automatic checks failed. Send it for review: the supervisor reads the failures and FINDINGS.md."
    elif [ -n "$bad" ]; then say "The automatic checks failed. The reviewer finishes this task, so send it for review."
    else say "The automatic checks passed on GitHub, so skip precheck. Send it for review."; fi
  else say "The automatic checks did not run on GitHub. Run: bash scripts/wf.sh precheck $P $T"; fi
  git update-ref -d "refs/github-results/$P/$T"; push_task
}

# Runs on GitHub (.github/workflows/records.yml), never needs this computer: does the next bookkeeping step of every task
# of the project. A round back on GitHub is collected; a lesson round may go back to its worker (lesson_decide); a
# round ready for review is sent (cloud-review.sh send, the instructions saved as REVIEW-REQUEST.md) and the review
# queue is told; a review that came back is received and acted on (verdict); an OpenCode task sent back starts its next
# round on GitHub. Tasks named after the project are started on GitHub first (with --model MODEL for all of them).
cmd_gh-records() {
  [ $# -ge 1 ] || die "Usage: gh-records <project> [--model MODEL] [task ...]"
  set_paths "$1"; shift; mkdir -p "$WT_ROOT"
  local t d n model="" wf="$ROOT/scripts/wf.sh"
  if [ "${1:-}" = --model ]; then model="${2:-}"; shift 2 || die "--model needs a name"; fi
  for t in "$@"; do
    valid_name "$t"
    if bash "$wf" work "$P" "$t" --worker opencode ${model:+--model "$model"} --github; then :; else ring "Could not start $P/$t on GitHub; see the Records run."; fi
  done
  for d in "$PDIR"/tasks/*/; do
    t="$(basename "$d")"; n=0
    # Each step is its own run of wf.sh, so one task's error does not stop the others.
    while [ "$n" -lt 4 ] && gh_step "$t"; do n=$((n + 1)); done
  done
  set_paths "$P"; start_next
  set_paths "$P"; lock; cost_note --fetch; git add -- "$PDIR/COSTS.csv" "$PDIR/COSTS.md" "$PDIR/GITHUB-JOBS.csv" 2>/dev/null
  git diff --cached --quiet -- "$PDIR" || git commit -q -m "[$P] cost of every run rebuilt" -- "$PDIR"
  push_main; unlock
}

# The cost log (COSTS.csv, COSTS.md). "add" records a Claude run (Opus reviewer or fixer, or anything else) in
# CLAUDE-RUNS.csv, for runs that did not put a "Run usage:" line in REVIEW.md or their fix commit.
cmd_cost() {
  [ $# -ge 1 ] || die "Usage: cost <project> [--fetch] | cost <project> add <task> <round> <role> <model> <tokens_in> <tokens_out> <paid_by> <minutes> <result> [cost_usd]"
  set_paths "$1"; shift
  if [ "${1:-}" = add ]; then
    shift; [ $# -ge 9 ] || die "cost add needs: <task> <round> <role> <model> <tokens_in> <tokens_out> <paid_by> <minutes> <result> [cost_usd] [cache_read]"
    local py; py="$(command -v python3 || command -v python)" || die "Python is needed."
    "$py" -I - "$PDIR/CLAUDE-RUNS.csv" "$@" <<'PY'
import csv, sys
from datetime import datetime, timezone
f, a = sys.argv[1], sys.argv[2:] + ["", ""]
cols = ["task", "round", "attempt", "role", "model", "started", "minutes", "tokens_in", "tokens_out", "cache_read",
        "cost_usd", "paid_by", "list_price_usd", "result", "source"]
row = dict.fromkeys(cols, "")
row.update(task=a[0], round=a[1], role=a[2], model=a[3], tokens_in=a[4], tokens_out=a[5], paid_by=a[6], minutes=a[7],
           result=a[8], cost_usd=a[9], cache_read=a[10], started=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC (logged)"),
           source="CLAUDE-RUNS.csv")
import os
new = not os.path.exists(f)
with open(f, "a", encoding="utf-8", newline="") as h:
    w = csv.DictWriter(h, cols, lineterminator="\n")
    if new:
        w.writeheader()
    w.writerow(row)
PY
  fi
  # One Claude conversation's running total (its session's own usage numbers), split by what the time since the last
  # reading was for (the owner's request of 22 December 2026). Readings are kept in CLAUDE-METER.csv.
  if [ "${1:-}" = meter ]; then
    shift; [ $# -ge 9 ] || die "cost meter needs: <conversation> <task> <activity> <input> <cache_read> <cache_write> <output> <cost_usd> <what was done> [--baseline] [--model MODEL]"
    local py; py="$(command -v python3 || command -v python)" || die "Python is needed."
    "$py" -I - "$ROOT/scripts" "$PDIR" "$@" <<'PY' || die "The reading was not logged."
import csv, os, sys
from datetime import datetime, timezone
sys.path.insert(0, sys.argv[1])
from costs import CLAUDE_ACTIVITIES
pdir, a = sys.argv[2], sys.argv[3:]
model = "claude-opus-5-6"
if "--model" in a:
    i = a.index("--model"); model = a[i + 1]; del a[i:i + 2]
base = "--baseline" in a
a = [x for x in a if x != "--baseline"]
name, task, what, text = a[0], a[1], a[2], a[8]
if what not in CLAUDE_ACTIVITIES:
    sys.exit("Activity must be one of: " + ", ".join(CLAUDE_ACTIVITIES))
KEYS = ["input", "cache_read", "cache_write", "output", "cost_usd"]
try:
    new = [int(x) for x in a[3:7]] + [float(a[7])]
except ValueError:
    sys.exit("The five numbers are the session's running totals: whole numbers, then the cost in USD.")
cols = ["conversation", "read_at", *KEYS]
f = os.path.join(pdir, "CLAUDE-METER.csv")
rows = list(csv.DictReader(open(f, encoding="utf-8", newline=""))) if os.path.exists(f) else []
last = next((r for r in reversed(rows) if r["conversation"] == name), None)
old = [float(last[k]) for k in KEYS] if last else [0] * 5
d = [n - o for n, o in zip(new, old)]
if min(d) < -1e-6:
    sys.exit(f"These totals are lower than the last reading of '{name}'. Another conversation needs another name.")
now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
def append(path, header, row):
    fresh = not os.path.exists(path)
    with open(path, "a", encoding="utf-8", newline="") as h:
        w = csv.DictWriter(h, header, lineterminator="\n")
        if fresh:
            w.writeheader()
        w.writerow(row)
if base:
    print(f"Baseline of '{name}' noted; nothing logged.")
elif d[0] + d[1] + d[2] + d[3] < 1:
    print("Nothing new since the last reading (the totals change when a turn ends)."); sys.exit(0)
else:
    runs = ["task", "round", "attempt", "role", "model", "started", "minutes", "tokens_in", "tokens_out", "cache_read",
            "cost_usd", "paid_by", "list_price_usd", "result", "source"]
    append(os.path.join(pdir, "CLAUDE-RUNS.csv"), runs, dict(dict.fromkeys(runs, ""), task=task, round="0", role=what,
           model=model, started=now + " UTC (logged)", tokens_in=int(d[0] + d[1] + d[2]), tokens_out=int(d[3]),
           cache_read=int(d[1]), paid_by="Claude plan", list_price_usd=f"{d[4]:.2f}",
           result=f"{text} (measured; conversation: {name})", source="CLAUDE-RUNS.csv"))
    print(f"Logged {what} for {task}: ${d[4]:.2f} at API prices.")
append(f, cols, dict(zip(cols, [name, now, *new])))
PY
    set --
  fi
  local py; py="$(command -v python3 || command -v python)" || die "Python is needed."
  "$py" -I "$ROOT/scripts/costs.py" "$PDIR" "$@"
  say "Commit and push $PDIR/COSTS.csv, COSTS.md (and CLAUDE-RUNS.csv) with the next records, or now."
}

# A task that needs the owner or the supervisor: told once, then left alone until its state changes.
stuck() { # message
  local rd="$TDIR/round-$ROUND"
  echo "$STATUS $ROUND: $1" > "$rd/STUCK"
  lock; commit_records "[$P/$T] round $ROUND: needs a decision"; unlock
  ring "$P/$T round $ROUND: $1 $(beat_first)"
}

gh_step() { # task; returns 0 when it moved the task on
  set_paths "$P" "$1"; load_state "$TDIR"
  local b="cloud/$P/$T/r$ROUND" rd="$TDIR/round-$ROUND" wf="$ROOT/scripts/wf.sh" v
  [ -f "$rd/STUCK" ] && [ "$(cut -d: -f1 "$rd/STUCK")" = "$STATUS $ROUND" ] && ! { { [ "$STATUS" = changes ] || [ "$STATUS" = conflict ]; } && remote_has "$b/fix"; } && return 1
  # The task's work, from GitHub (each run starts from a fresh copy of main).
  if [ "$STATUS" != github ] && [ "$STATUS" != approved ]; then
    git show-ref -q --verify "refs/heads/$BRANCH" || git fetch -q origin "+refs/heads/$BRANCH:refs/heads/$BRANCH" 2>/dev/null ||
      { [ -n "$COMMIT" ] && git fetch -q origin "+refs/heads/$b/work:refs/heads/$BRANCH" 2>/dev/null &&
        { [ "$(git rev-parse --short "$BRANCH")" = "$COMMIT" ] || git branch -q -D "$BRANCH"; }; }
    if git show-ref -q --verify "refs/heads/$BRANCH" && [ ! -d "$WT" ]; then git worktree prune; git worktree add -q "$WT" "$BRANCH"; fi
  fi
  case "$STATUS" in
    github)
      remote_has "$b/result" || return 1
      bash "$wf" collect "$P" "$T" || { load_state "$TDIR"; v="$(grep -h '^SPLIT: ' "$rd/RUN.log" 2>/dev/null | tail -n 1)"; stuck "the worker run failed on GitHub after its restarts. ${v:-It needs the supervisor.}"; }
      return 0 ;;
    review)
      if [ -f "$rd/REVIEW.md" ]; then
        # A fix the review names was fetched by "receive", maybe in an earlier run: fetch it again.
        ! remote_has "$b/fix" || git fetch -q origin "+refs/heads/$b/fix:refs/reviewer-fixes/$P/$T" 2>/dev/null
        # Approved app work merges only after the full checks passed on it combined with main (merge-gate.sh).
        if gate_on && [ "$(review_verdict < "$rd/REVIEW.md")" = APPROVED ]; then
          gate_step; v=$?; [ "$v" -eq 2 ] || return "$v"
        fi
        bash "$wf" verdict "$P" "$T" 2> "$WT_ROOT/verdict.err" || { stuck "verdict refused the review: $(tail -n 1 "$WT_ROOT/verdict.err")"; return 1; }
        load_state "$TDIR"; push_task
        case "$STATUS" in
          approved) say "$P/$T is approved and merged." ;;
          # Not on the queue: "Review due" for the new round follows within seconds, and every post there wakes a paid
          # conversation (the owner's request of 22 December 2026).
          review) say "$P/$T: the reviewer's fix is round $ROUND and needs a fresh review." ;;
        esac
        return 0
      fi
      # A round sent for review from the computer has no REVIEW-REQUEST.md, but its records are on GitHub.
      if [ -f "$rd/REVIEW-REQUEST.md" ] || remote_has "$b/records"; then
        remote_has "$b/review" || return 1
        bash "$ROOT/scripts/cloud-review.sh" receive "$P" "$T" || return 1
        v="$(tr -d '\r*' < "$rd/REVIEW.md" | sed -n 's/^VERDICT: *//p' | tail -n 1)"
        lock; commit_records "[$P/$T] round $ROUND: review received ($v)"; unlock
        [ "$v" != "NOT TESTED" ] || { stuck "the review says NOT TESTED; it needs a review that can run the checks."; return 1; }
        return 0
      fi
      if tester_report_only && [ ! -f "$rd/TESTER-SENT-BACK" ] && lesson_decide; then
        ring "$P/$T round $ROUND went back to Gemini ($LESSON_FAIL). Run on the computer: bash scripts/wf.sh auto $P $T"; return 0
      fi
      bash "$ROOT/scripts/cloud-review.sh" send "$P" "$T" > "$rd/REVIEW-REQUEST.md" || { rm -f "$rd/REVIEW-REQUEST.md"; return 1; }
      lock; commit_records "[$P/$T] round $ROUND: sent for the cloud review"; unlock
      ring "Review due: $P/$T round $ROUND. Instructions: $PDIR/tasks/$T/round-$ROUND/REVIEW-REQUEST.md$(grep -qs '^   LEAN RE-REVIEW' "$rd/REVIEW-REQUEST.md" && echo " Lean re-review of one fix: it reads only the earlier review, the fix's diff and its test summary (the owner's rule, 20 December 2026).")$(grep -qs '^5\. REVIEWER FIXES ITS OWN FINDINGS' "$rd/REVIEW-REQUEST.md" && echo " The reviewer fixes what it finds itself, runs the full checks once, and a lean re-review checks a larger fix (the owner's rule, 20 December 2026).")$(grep -qs '^QUICK CHECK AFTER THE FRESH PASS' "$rd/PRECHECK.md" && echo " GitHub ran only a quick check after the fresh tester pass (it added only tests), so the review runs the full checks once, browser tests included, before it approves (the owner's rule, 20 December 2026).") $(beat_first)"
      return 0 ;;
    changes|conflict)
      # The fixer's commit is back: it becomes the next round, for a fresh review.
      if [ "$STATUS" = changes ] && remote_has "$b/fix"; then
        bash "$wf" reviewer-fix "$P" "$T" 2> "$WT_ROOT/fix.err" || { stuck "the fix could not be recorded: $(tail -n 1 "$WT_ROOT/fix.err")"; return 1; }
        set_paths "$P" "$T"; push_task; return 0
      fi
      if [ "$STATUS" = changes ]; then
        # shellcheck disable=SC2012
        if [ "$(fixes_used)" -lt "${MAX_FIXES:-3}" ]; then
          stuck "Fix due (Opus 5.5, high effort, fix $(( $(fixes_used) + 1 )) of ${MAX_FIXES:-3}): fix only what REVIEW.md lists (it names where each problem is and its error), then run the FULL checks before pushing (typecheck, lint, every unit test, the build and every browser test on phone, tablet and desktop; known failures in KNOWN-FAILURES.md do not count) and fix whatever else fails, and push one commit on the round's work to $b/fix. Its message holds a short test summary (one line per check with its result) for the lean re-review, and ends with one line for the cost log: Run usage: model=<model id> tokens_in=<N> tokens_out=<N> paid_by=\"<Claude plan, Duet credit or API>\" minutes=<N> started=\"<YYYY-MM-DD HH:MM> UTC\" (~ before an estimate)."
        else stuck "OWNER DECIDES: the review still asks for changes after ${MAX_FIXES:-3} Opus fixes (MAX_FIXES). No more fixes run until the owner says how to go on."; fi
        return 1
      fi
      # Overlaps another approved task: the fixer merges main into the work (a merge round cannot run on GitHub).
      if remote_has "$b/fix"; then
        bash "$wf" reviewer-fix "$P" "$T" 2> "$WT_ROOT/fix.err" || { stuck "the merge could not be recorded: $(tail -n 1 "$WT_ROOT/fix.err")"; return 1; }
        set_paths "$P" "$T"; push_task; return 0
      fi
      stuck "Fix due (Opus 5.5, high effort): the approved work overlaps main. Merge main into the task branch, resolve the conflicts, run the checks, and push the merge commit to $b/fix."
      return 1 ;;
  esac
  return 1
}

# Runs the parts of "npm run check" one by one, so that one failure does not hide the next, and the build.
# Writes $2/PRECHECK.md and the logs; returns 1 if a check failed. Used here and on GitHub.
run_checks() { # product folder, output folder, path to hide in the output
  local dir="$1" out="$2" here="${3:-}" step code failed="" extra
  run_step() { # name, command...
    local name="$1" limit=1200; shift
    # The unit tests get 40 minutes (WF_TEST_TIMEOUT, seconds): by task 25 they outgrew 20 on GitHub's runners.
    [ "$name" = test ] && limit="${WF_TEST_TIMEOUT:-2400}"
    ( cd "$dir" && env -u GEMINI_API_KEY -u GOOGLE_API_KEY -u OPENCODE_API_KEY -u DEEPSEEK_API_KEY CI=1 NO_COLOR=1 FORCE_COLOR=0 NEXT_TELEMETRY_DISABLED=1 timeout "$limit" "$@" ) > "$out/$name.log" 2>&1 < /dev/null
  }
  # WF_SKIP_INSTALL=1 (wf-check, when the lock file is the same as at its last run): the libraries are already there.
  if [ "${WF_SKIP_INSTALL:-}" = 1 ] && [ -d "$dir/node_modules" ]; then say "Libraries already installed (same lock file)"
  else
    say "Installing libraries"
    run_step install npm ci --ignore-scripts --no-audit --no-fund ||
      { tail -n 20 "$out/install.log" >&2; echo "The libraries could not be installed, so nothing was checked. The full output is in $out." >&2; return 2; }
  fi
  # WF_QUICK_TESTS (wf-check in a fix attempt, the owner's rule of 17 December 2026): typecheck, lint and only the
  # named test files; no build and no other tests. The full checks still run once at the end of every attempt.
  local steps="typecheck lint test build" quick=() quick_e2e=() isquick=""
  # WF_E2E=1 (GitHub's checks job, the owner's rule of 17 December 2026): the full browser test set as well.
  [ "${WF_E2E:-}" != 1 ] || steps="$steps e2e"
  if [ -n "${WF_QUICK_TESTS:-}" ]; then steps="typecheck lint test"; read -r -a quick <<< "$WF_QUICK_TESTS"; isquick=1; fi
  {
    echo "# Automatic checks, round $ROUND"; echo
    echo "Run by the workflow before the review${ON_GITHUB:+, on a GitHub Linux machine}. Passing here is not an approval."; echo
    if [ ${#quick[@]} -gt 0 ]; then echo "QUICK CHECK: typecheck, lint and only these test files: ${quick[*]}. No build and no other tests; the full checks run again at the end."; echo; fi
  } > "$out/PRECHECK.md"
  # The habit checks (the owner's rule, 18 December 2026; scripts/habit-checks.mjs): file size, empty error handlers,
  # reloads and fixed waits in browser tests and, in a full run, outside links. What the product already had is listed
  # in HABITS-BASELINE.txt next to the product folder and does not count.
  say "Running: habit checks"
  if node "$ROOT/scripts/habit-checks.mjs" check "$dir" $([ -n "$isquick" ] || echo --links) > "$out/habits.log" 2>&1; then
    echo "- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed" >> "$out/PRECHECK.md"
  else
    failed=1
    { echo "- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): FAILED:"; echo
      grep '^habit: ' "$out/habits.log" | head -n 60 | sed 's/^habit: /  - /'
      grep -q '^habit: ' "$out/habits.log" || { echo '````'; tail -n 20 "$out/habits.log"; echo '````'; }; echo; } >> "$out/PRECHECK.md"
  fi
  grep '^note: ' "$out/habits.log" 2>/dev/null | sed 's/^note: /  - note: /' >> "$out/PRECHECK.md"
  # Vitest gets more time and fewer parallel files: slower computers miss its default limits.
  for step in $steps; do
    extra=()
    [ "$step" = test ] && grep -qE '"test": *"vitest' "$dir/package.json" && extra=(-- --testTimeout=60000 --hookTimeout=60000 --maxWorkers=4)
    [ "$step" = test ] && [ ${#quick[@]} -gt 0 ] && { [ ${#extra[@]} -gt 0 ] || extra=(--); extra+=("${quick[@]}"); }
    # A missing command counts as failed (the owner's rule, 15 December 2026): removing it must not make a check pass.
    if ! (cd "$dir" && node -e "process.exit(((require('./package.json').scripts||{})[process.argv[1]])?0:1)" "$step") 2>/dev/null; then
      failed=1; echo "- \`npm run $step\`: FAILED: package.json has no \"$step\" command, so this check could not run." >> "$out/PRECHECK.md"
      continue
    fi
    say "Running: npm run $step"
    if [ "$step" = e2e ]; then run_e2e "$dir" "$out" ${quick_e2e[@]+"${quick_e2e[@]}"}; code=$?
    else run_step "$step" npm run "$step" ${extra[@]+"${extra[@]}"}; code=$?; fi
    # Failed only in tests listed in the project's KNOWN-FAILURES.md (failures outside this task, the owner's decision):
    # those do not count. Any other failure, or a failure that names no test, still counts.
    if [ "$code" -ne 0 ] && { [ "$step" = test ] || [ "$step" = e2e ]; } && [ -n "$(known_failures "$dir")" ]; then
      local names unknown
      if [ "$step" = e2e ]; then names="$(failing_e2e < "$out/e2e.log")"; else names="$(failing_tests < "$out/test.log")"; fi
      unknown="$(grep -vxF -f <(known_failures "$dir") <<< "$names" | grep -v '^$')"
      if [ -n "$names" ] && [ -z "$unknown" ] && ! grep -qE 'Unhandled (Errors|Rejection)|Error: .*(Failed to load|Cannot find)' "$out/$step.log"; then
        { echo "- \`npm run $step\`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):"
          sed 's/^/  - known: /' <<< "$names"; } >> "$out/PRECHECK.md"
        continue
      fi
    fi
    if [ "$code" -eq 0 ]; then echo "- \`npm run $step\`: passed" >> "$out/PRECHECK.md"
    else
      failed=1
      {
        echo "- \`npm run $step\`: FAILED (exit code $code). End of its output:"; echo; echo '````'
        sed -E 's/\x1b\[[0-9;]*[A-Za-z]//g' "$out/$step.log" | tr '\\' '/' | { if [ -n "$here" ]; then sed "s|$here/||g"; else cat; fi; } | tail -n 150 | cut -c1-600; echo '````'; echo
      } >> "$out/PRECHECK.md"
    fi
  done
  # Lint warnings compared with main (the owner's rule, 20 December 2026: "Add the lint check"; MISTAKES-TO-AVOID item
  # 17; scripts/lint-warnings.mjs): a change may not add ESLint warnings. Only the files it changed are linted, now and
  # as on main, per file and rule. Main's product comes from wf.sh habits-baseline (WF_MAIN_PRODUCT).
  if [ -n "${WF_MAIN_PRODUCT:-}" ] && [ -d "$WF_MAIN_PRODUCT" ]; then
    say "Running: lint warnings compared with main"
    ( cd "$dir" && env -u GEMINI_API_KEY -u GOOGLE_API_KEY -u OPENCODE_API_KEY -u DEEPSEEK_API_KEY timeout 600 node "$ROOT/scripts/lint-warnings.mjs" check "$dir" "$WF_MAIN_PRODUCT" ) > "$out/lintwarn.log" 2>&1 < /dev/null; code=$?
    case "$code" in
      0) echo "- lint warnings compared with main: no new warnings" ;;
      1) failed=1
         echo "- lint warnings compared with main: FAILED. This change adds ESLint warnings (mistake 17). Fix each one in the code; do not switch the rule off:"; echo
         grep '^lint-warning: ' "$out/lintwarn.log" | head -n 40 | sed 's/^lint-warning: /  - /'; echo ;;
      *) echo "- lint warnings compared with main: not compared ($(grep -m1 '^note: ' "$out/lintwarn.log" | sed 's/^note: //' | cut -c1-200))" ;;
    esac >> "$out/PRECHECK.md"
    [ "$code" -eq 2 ] || grep '^note: ' "$out/lintwarn.log" | sed 's/^note: /  - note: /' >> "$out/PRECHECK.md"
  else
    echo "- lint warnings compared with main: not compared (main's product could not be read here)" >> "$out/PRECHECK.md"
  fi
  # Mistakes that came back in several tasks (the owner's rule, 22 December 2026; scripts/repeat-checks.mjs), compared
  # with main's product. From task 27 on: task 26 was in its review when the checks started.
  if repeats_off; then echo "- repeated mistakes compared with main: not run (this task started before the checks, which begin with task 27)" >> "$out/PRECHECK.md"
  elif [ -n "${WF_MAIN_PRODUCT:-}" ] && [ -d "$WF_MAIN_PRODUCT" ]; then
    say "Running: repeated mistakes compared with main"
    timeout 600 node "$ROOT/scripts/repeat-checks.mjs" check "$dir" "$WF_MAIN_PRODUCT" > "$out/repeats.log" 2>&1 < /dev/null; code=$?
    if [ "$code" -eq 0 ]; then echo "- repeated mistakes compared with main: none found"
    elif [ "$code" -eq 1 ] && grep -q '^repeat: ' "$out/repeats.log"; then failed=1
      echo "- repeated mistakes compared with main: FAILED. This change repeats mistakes that earlier tasks made. Fix each one in the code:"; echo
      grep '^repeat: ' "$out/repeats.log" | head -n 40 | sed 's/^repeat: /  - /'; echo
    else echo "- repeated mistakes compared with main: not compared ($(grep -m1 '^note: ' "$out/repeats.log" | sed 's/^note: //' | cut -c1-200))"; fi >> "$out/PRECHECK.md"
    [ "$code" -gt 1 ] || grep '^note: ' "$out/repeats.log" | sed 's/^note: /  - note: /' >> "$out/PRECHECK.md"
  else echo "- repeated mistakes compared with main: not compared (main's product could not be read here)" >> "$out/PRECHECK.md"; fi
  [ -z "$failed" ] || failure_list "$out" "$here" "$dir" >> "$out/PRECHECK.md"
  echo >> "$out/PRECHECK.md"; echo "RESULT: $([ -n "$failed" ] && echo FAILED || echo PASSED)" >> "$out/PRECHECK.md"
  [ -z "$failed" ]
}

# True for Sanad's tasks up to 26, which were built or in review before the repeated-mistake checks started.
repeats_off() {
  local me="${WF_TASK:-}"
  [ -n "$me" ] || { [[ "${GITHUB_REF_NAME:-}" == cloud/sanad/*/* ]] && me="$(cut -d/ -f3 <<< "$GITHUB_REF_NAME")"; }
  [[ "$me" =~ ^([0-9]{2})- ]] && [ "$((10#${BASH_REMATCH[1]}))" -le 26 ]
}

# The test names in the project's KNOWN-FAILURES.md (next to the product folder): "- <test file> > ... > <name> | why".
# A line "| until <task>" still counts as a failure when that task itself is checked (its work must make it pass).
known_failures() { # product folder
  local f="$1/../KNOWN-FAILURES.md" me="${WF_TASK:-}"
  [ -n "$me" ] || { [[ "${GITHUB_REF_NAME:-}" == cloud/*/*/* ]] && me="$(cut -d/ -f3 <<< "$GITHUB_REF_NAME")"; }
  [ -f "$f" ] || return 0
  if [ -n "$me" ]; then grep -vF "| until $me" "$f"; else cat "$f"; fi |
    sed -n 's/^- \(.*\) | .*$/\1/p; t; s/^- \(.*\)$/\1/p' | sed 's/ *$//' | grep -v '^$'
  return 0
}
# The browser tests (Playwright) with up to 2 retries, as the reviews run them, through a small config file next to the
# product's own: it keeps everything but the browser when Microsoft Edge is not installed (Chrome, else Playwright's own).
run_e2e() { # product folder, output folder, [only these browser test files]
  local dir="$1" out="$2" ch="" code; shift 2
  [ -f "$dir/playwright.config.ts" ] || { echo "No playwright.config.ts." > "$out/e2e.log"; return 1; }
  if [ -x /opt/microsoft/msedge/msedge ] || command -v msedge >/dev/null || [ -d "/c/Program Files (x86)/Microsoft/Edge" ]; then ch=""
  elif command -v google-chrome >/dev/null; then ch=chrome; else ch=bundled; fi
  cat > "$dir/.wf-e2e.config.ts" <<'CFG'
import base from './playwright.config';
import { defineConfig } from '@playwright/test';
const b: any = base;
const ch = process.env.WF_E2E_CHANNEL;
export default defineConfig({ ...b, retries: 2, reporter: [['list']],
  use: { ...b.use, ...(ch === 'bundled' ? { channel: undefined } : ch ? { channel: ch } : {}) } });
CFG
  ( cd "$dir" && env -u GEMINI_API_KEY -u GOOGLE_API_KEY -u OPENCODE_API_KEY -u DEEPSEEK_API_KEY CI=1 NO_COLOR=1 FORCE_COLOR=0 NEXT_TELEMETRY_DISABLED=1 \
      WF_E2E_CHANNEL="$ch" timeout 2400 npx playwright test -c .wf-e2e.config.ts "$@" ) > "$out/e2e.log" 2>&1 < /dev/null
  code=$?; rm -f "$dir/.wf-e2e.config.ts"; return $code
}
# The browser tests that failed after their retries, from a Playwright list-reporter log (stdin), one per line as
# "e2e: <spec file> > <title>" (without the device and line numbers).
failing_e2e() {
  sed -E 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -v '^\[WebServer\]' |
    awk '/^ +[0-9]+ failed$/{t=1;next} t&&/^ +[0-9]+ (flaky|skipped|passed|did not run|interrupted)/{t=0} t&&/\] › /' |
    sed -E 's/^ *\[[^]]*\] › //; s/:[0-9]+:[0-9]+ › / > /; s/ › / > /g; s/ *$//; s/^/e2e: /' | sort -u
}
# The names of the failing tests in a Vitest log (stdin), one per line: "<test file> > <describe> > <test>".
failing_tests() {
  sed -E 's/\x1b\[[0-9;]*[A-Za-z]//g' | sed -n 's/^ *FAIL  *//p' | sed 's/ *$//' | sort -u
}

# Every failure of a check run, one numbered line each (F1, F2, ...): where it is (file and line, or test file and
# test name) and the exact error. The hand-off note of a fix attempt is built from it (the owner's rule, 17 December 2026).
failure_list() { # output folder of run_checks, path to hide
  local out="$1" here="${2:-}" n=0 line
  known_failures "${3:-/nonexistent}" > "$out/known.txt"
  clean() { sed -E 's/\x1b\[[0-9;]*[A-Za-z]//g' "$1" 2>/dev/null | tr '\\' '/' | { if [ -n "$here" ]; then sed "s|$here/||g"; else cat; fi; }; }
  local lines; lines="$({
    [ ! -f "$out/habits.log" ] || grep '^habit: ' "$out/habits.log" | head -n 40
    [ ! -f "$out/typecheck.log" ] || clean "$out/typecheck.log" | grep -E 'error TS[0-9]+' | head -n 40 | sed -E 's/^ +//; s/^/typecheck: /'
    [ ! -f "$out/lintwarn.log" ] || grep '^lint-warning: ' "$out/lintwarn.log" | head -n 40 | sed 's/^lint-warning: /lint warning (new compared with main): /'
    [ ! -f "$out/repeats.log" ] || grep '^repeat: ' "$out/repeats.log" | head -n 40 | sed 's/^repeat: /repeated mistake: /'
    [ ! -f "$out/lint.log" ] || clean "$out/lint.log" | awk '/^[^ ]/{f=$0} /^ +[0-9]+:[0-9]+ +error/{l=$1; sub(/^ +[0-9]+:[0-9]+ +error +/,""); print "lint: " f ":" l ": " $0}' | head -n 40
    [ ! -f "$out/test.log" ] || clean "$out/test.log" | awk -v known="$out/known.txt" '
      function emit() { if (name != "" && !(name in seen)) { seen[name] = 1; printf "test: %s%s: %s\n", name, (loc != "" ? " (at " loc ")" : ""), substr(err, 1, 300) } name = "" }
      BEGIN { while ((getline k < known) > 0) skip[k] = 1 }
      /^ *FAIL +/ { emit(); name = $0; sub(/^ *FAIL +/, "", name); sub(/ +$/, "", name); if (name in skip) { name = ""; next } err = ""; loc = ""; next }
      name != "" && err == "" && /[A-Za-z]*Error/ { err = $0; sub(/^ +/, "", err); next }
      name != "" && /❯ .*:[0-9]+/ { loc = $0; sub(/^.*❯ +/, "", loc); emit(); next }
      END { emit() }' | head -n 60
    grep -qF '`npm run e2e`: FAILED' "$out/PRECHECK.md" && [ -f "$out/e2e.log" ] &&
      failing_e2e < "$out/e2e.log" | grep -vxF -f "$out/known.txt" | head -n 30 | sed 's/^e2e: /browser test: /'
    grep -qF '`npm run build`: FAILED' "$out/PRECHECK.md" &&
      clean "$out/build.log" | grep -E 'Type error|Error:|error ' | head -n 5 | sed -E 's/^ +//; s/^/build: /'
  } | while IFS= read -r line; do n=$((n + 1)); echo "F$n. $line"; done)"
  [ -z "$lines" ] || { echo; echo "## Every failure, one per line"; echo; echo "$lines"; }
}

# The guard (the owner's rule, 15 December 2026): lists changes between two commits that can make the checks prove less.
# They are flagged for the review, not refused: a task may have a good reason. Prints a "## Guard" section.
CHECK_SETTINGS_RE='(^|/)(vitest|vite|jest|playwright|eslint)\.config\.[cm]?[jt]s$|(^|/)\.eslintrc[^/]*$|(^|/)\.eslintignore$|(^|/)tsconfig[^/]*\.json$'
TEST_FILE_RE='(^|/)(tests?|__tests__)/|\.(test|spec)\.[cm]?[jt]sx?$'
guard_flags() { # repo, base commit, new commit, product path (projects/<p>/product)
  local repo="$1" base="$2" new="$3" pr="$4" a b f flags=() n
  scripts_of() { git -C "$repo" show "$1:$pr/package.json" 2>/dev/null |
    node -e 'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{let s={};try{s=JSON.parse(t).scripts||{}}catch(e){}
      for(const k of ["typecheck","lint","test","build"])console.log(k+"\t"+(s[k]===undefined?"(none)":s[k]))})'; }
  if git -C "$repo" cat-file -e "$base:$pr/package.json" 2>/dev/null; then
    a="$(scripts_of "$base")"; b="$(scripts_of "$new")"
    while IFS=$'\t' read -r k v; do
      f="$(grep "^$k	" <<< "$a" | cut -f2-)"
      [ "$f" = "$v" ] || flags+=("- Guard: the \`$k\` command in package.json changed from \`$f\` to \`$v\`.")
    done <<< "$b"
  fi
  while IFS= read -r f; do
    [ -n "$f" ] && flags+=("- Guard: a check settings file changed: $f")
  done < <(git -C "$repo" -c core.quotePath=false diff --no-renames --name-only "$base" "$new" -- "$pr" | grep -E "$CHECK_SETTINGS_RE")
  while IFS= read -r f; do
    [ -n "$f" ] && flags+=("- Guard: a test file was deleted (or moved): $f")
  done < <(git -C "$repo" -c core.quotePath=false diff --no-renames --diff-filter=D --name-only "$base" "$new" -- "$pr" | grep -E "$TEST_FILE_RE")
  while IFS=$'\t' read -r n f; do
    [ -n "$f" ] && flags+=("- Guard: $n new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error, wf-ok: an error handler left empty on purpose) in $f")
  done < <(git -C "$repo" -c core.quotePath=false diff --no-renames -U0 "$base" "$new" -- "$pr" | awk '
      /^\+\+\+ / { f = substr($0, 7); next }
      /^\+/ && /(\.(only|skip)[ \t]*[(.]|eslint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error|wf-ok:)/ { c[f]++ }
      END { for (k in c) print c[k] "\t" k }' | sort -k2)
  echo "## Guard: changes that can make the checks prove less"; echo
  if [ ${#flags[@]} -eq 0 ]; then echo "Nothing flagged."
  else
    echo "Flagged for the review, not errors by themselves. For each one, the review must say why it is right or require it undone:"; echo
    printf '%s\n' "${flags[@]}"
  fi
}

# Used on GitHub (the checks job and wf-check's setup): writes the habit checks' list of what main's product already
# has (scripts/habit-checks.mjs), so only what a task adds counts, also after other tasks merged. Fails quietly: the
# checks then use projects/<p>/HABITS-BASELINE.txt. With a fourth argument, it also keeps a copy of main's product
# there (without libraries), for the lint warnings compared with main (export it as WF_MAIN_PRODUCT).
cmd_habits-baseline() { # repo, product path (projects/<p>/product), output file [, folder for main's product]
  [ $# -eq 3 ] || [ $# -eq 4 ] || die "Usage: habits-baseline <repo> <product path> <output file> [main copy folder]"
  local tmp keep="${4:-}"; tmp="$(mktemp -d)"
  [ -z "$keep" ] || rm -rf "$keep"
  # A shallow fetch only in a shallow copy (GitHub's), so the computer's full copy never becomes shallow.
  local depth=""; [ "$(git -C "$1" rev-parse --is-shallow-repository 2>/dev/null)" = true ] && depth=--depth=1
  git -C "$1" fetch -q $depth origin main 2>/dev/null && git -C "$1" archive FETCH_HEAD -- "$2" 2>/dev/null | tar -x -C "$tmp" 2>/dev/null &&
    [ -d "$tmp/$2" ] && node "$ROOT/scripts/habit-checks.mjs" baseline "$tmp/$2" > "$3" 2>/dev/null
  local code=$?
  if [ -n "$keep" ] && [ -d "$tmp/$2" ]; then
    # Where the history allows it, main as it was when this work branched off, so files main changed since then
    # (and this work did not) are not compared; a shallow copy (GitHub's rounds) uses main as it is now.
    local base; base="$(git -C "$1" merge-base HEAD FETCH_HEAD 2>/dev/null)"
    if [ -n "$base" ] && [ "$base" != "$(git -C "$1" rev-parse FETCH_HEAD 2>/dev/null)" ]; then
      rm -rf "$tmp/base" && mkdir -p "$tmp/base" && git -C "$1" archive "$base" -- "$2" 2>/dev/null | tar -x -C "$tmp/base" 2>/dev/null &&
        [ -d "$tmp/base/$2" ] && rm -rf "$tmp/$2" && mv "$tmp/base/$2" "$tmp/$2"
    fi
    mkdir -p "$(dirname "$keep")" && mv "$tmp/$2" "$keep" 2>/dev/null || rm -rf "$keep"
  fi
  rm -rf "$tmp"
  [ "$code" -eq 0 ] && say "Habit checks: compared with main's product." || { rm -f "$3"; say "Habit checks: main could not be read; using the project's HABITS-BASELINE.txt."; }
  return 0
}

# Used by the GitHub workflow: adds the guard section to a PRECHECK.md.
cmd_guard() { # repo, base commit, new commit, product path, PRECHECK.md
  [ $# -eq 5 ] || die "Usage: guard <repo> <base commit> <new commit> <product path> <PRECHECK.md>"
  [ -f "$5" ] || return 0
  { echo; guard_flags "$1" "$2" "$3" "$4"; } >> "$5"
}

# Runs the product's own checks in the worker's copy before the review. It can send work back, never approve it.
# True when the reviewer finishes this round itself, so failed checks and problems of any size go to the
# reviewer and not to the worker: for a task with REVIEWER-MAY-FINISH, and (the user's rule, 15 December 2026)
# for any task that a review already sent back once, so that no task goes back to its worker a second time.
# A larger fix then becomes a new round, which a fresh review checks. That fresh review may make only small
# fixes, so reviews cannot keep handing each other large fixes.
# The owner's rule (15 December 2026, 22:16 UTC): once a task has been reviewed, it never goes back to a worker.
# Whatever the review finds is fixed by Opus 5.5 at high effort (the fixer), whose fix becomes a new round with a
# fresh review. This holds for app tasks and lessons. Before the review, the automatic loops still send work back.
reviewer_finishes() { return 0; }
senior_tester() { local m=""; [ -f "$TDIR/SENIOR-TESTER" ] && m="$(head -n 1 "$TDIR/SENIOR-TESTER" | tr -d ' \r')"; printf '%s' "$m"; }
# True when the tester only reads and reports (line 2 of SENIOR-TESTER is "report-only"): it writes FINDINGS.md and
# changes nothing. Used for academy lessons written on this computer (the owner's rule, 15 December 2026).
tester_report_only() { [ -f "$TDIR/SENIOR-TESTER" ] && [ "$(sed -n 2p "$TDIR/SENIOR-TESTER" | tr -d ' \r')" = report-only ]; }
# How many times a review may send this task back to its worker.
# True when the task has a senior tester that writes tests (not report-only).
tests_tester() { [ -n "$(senior_tester)" ] && ! tester_report_only; }
# The owner's rule of 15 December 2026: a review instructs the worker once; the next review fixes everything itself.
send_backs() { echo 0; }

cmd_precheck() {
  [ $# -eq 2 ] || die "Usage: precheck <project> <task>"
  set_paths "$1" "$2"; load_state "$TDIR"
  case "$STATUS" in review|changes) ;; *) die "There is no finished round to check (status: $STATUS)." ;; esac
  local rdir="$TDIR/round-$ROUND" dir="$WT/$PRODUCT" out failed="" here code
  if [ "$STATUS" = review ] && [ -f "$rdir/BY-REVIEWER" ]; then
    say "Round $ROUND was written by a cloud reviewer, which ran every check in the cloud (the user's rule), so skip precheck. Send it for review."; return 0
  fi
  if [ "$STATUS" = review ] && [ -f "$rdir/PRECHECK.md" ]; then
    say "The checks for round $ROUND already ran (on GitHub):"; grep -E '^- |^RESULT' "$rdir/PRECHECK.md"; return 0
  fi
  [ -d "$dir" ] || die "The worker's copy is missing: $dir"
  [ -f "$dir/package.json" ] || { say "No package.json, so there is nothing to check."; return 0; }
  [ -d "/c/Program Files/nodejs" ] && PATH="$PATH:/c/Program Files/nodejs"
  command -v npm >/dev/null || die "Node.js (npm) was not found."
  here="$WT"; command -v cygpath >/dev/null && here="$(cygpath -m "$WT")"
  out="$WT_ROOT/precheck-$$"; mkdir -p "$out"
  say "$P/$T round $ROUND: checking the worker's copy"
  # The habit checks count only what this task adds to main's product, as on GitHub.
  cmd_habits-baseline "$WT" "$PRODUCT" "$out/habits-baseline.txt" "$out/main-product" >/dev/null 2>&1 || true
  [ ! -s "$out/habits-baseline.txt" ] || export WF_HABITS_BASELINE="$out/habits-baseline.txt"
  [ ! -d "$out/main-product" ] || export WF_MAIN_PRODUCT="$out/main-product"
  run_checks "$dir" "$out" "$here"; code=$?
  rm -rf "$out/main-product"
  [ "$code" -eq 2 ] && die "Nothing was checked."
  [ "$code" -eq 0 ] || failed=1
  { echo; guard_flags "$ROOT" "$(git merge-base main "$BRANCH")" "$BRANCH" "$PRODUCT"; } >> "$out/PRECHECK.md"
  git -C "$WT" reset -q --hard && git -C "$WT" clean -fdq   # keeps ignored files such as node_modules
  if [ "$STATUS" = review ]; then
    cp "$out/PRECHECK.md" "$rdir/PRECHECK.md"; lock
    if [ -n "$failed" ] && reviewer_finishes; then say "The checks failed. The reviewer finishes this task, so send it for review."
    elif [ -n "$failed" ]; then STATUS="changes"; FAILED_REVIEWS=$((FAILED_REVIEWS + 1)); save_state; fi
    commit_records "[$P/$T] round $ROUND: automatic checks $([ -n "$failed" ] && echo failed || echo passed)"; unlock
    rm -rf "$out"; out="$rdir"
  else echo "This round was already sent back, so this result is only for reading."; fi
  grep -E '^- |^RESULT' "$out/PRECHECK.md"; echo "Details: ${out#"$ROOT"/}/PRECHECK.md"
  [ -z "$failed" ]
}

# Used by the GitHub workflow only: checks a product folder and writes PRECHECK.md to the output folder.
cmd_ci-checks() { # product folder, output folder, round
  [ $# -eq 3 ] || die "Usage: ci-checks <product folder> <output folder> <round>"
  ROUND="$3"; mkdir -p "$2"
  [ -f "$1/package.json" ] || { say "No package.json, so there is nothing to check."; return 0; }
  ON_GITHUB=1 run_checks "$1" "$2" "$(cd "$1/../../.." && pwd)"
}

# A reviewer may fix small problems itself (the user agreed on 14 December 2026). Its commit is used only
# if it sits directly on the reviewed work and is small: changes to files this task already changed, nothing else.
# With a file REVIEWER-MAY-FINISH in the task folder (only after the user agrees, for that task), the fix may be of
# any size inside the product, but it is not merged: it becomes a new round that a fresh reviewer must approve.
# Prints why a reviewer's fix is not small; prints nothing if it is small.
small_fix_problem() { # fix commit
  local f lines
  [ -z "$(git diff --no-renames --diff-filter=M --name-only "$BRANCH" "$1" | head -n 1)" ] && { echo "The reviewer's fix changes no existing file."; return; }
  [ -z "$(git diff --no-renames --diff-filter=m --name-only "$BRANCH" "$1")" ] || { echo "The reviewer's fix adds or removes files, so it is not a small fix."; return; }
  while IFS= read -r f; do
    [[ "$f" == "$PRODUCT"/* ]] || { echo "The reviewer's fix changes a file outside the product: $f"; return; }
    git diff --quiet "main...$BRANCH" -- ":(literal)$f" && { echo "The reviewer's fix changes a file this task did not touch: $f"; return; }
  done < <(git -c core.quotePath=false diff --no-renames --name-only "$BRANCH" "$1")
  lines="$(git diff --no-renames --numstat "$BRANCH" "$1" | awk '$1=="-"{n+=9999} {n+=$1+$2} END{print n+0}')"
  [ "$lines" -le 60 ] || echo "The reviewer's fix changes $lines lines; at most 60 count as small."
}

take_reviewer_fix() { # review file
  local fix ref="refs/reviewer-fixes/$P/$T" why lines
  fix="$(tr -d '\r`' < "$1" | sed -n 's/^Reviewer fix commit: *\([0-9a-f]\{40\}\) *$/\1/p' | tail -n 1)"
  if [ -z "$fix" ]; then
    grep -qi '^Reviewer fix commit: *`*[0-9a-f]' "$1" && die "The review names a fix commit, but not by its full id."
    grep -qs '^RESULT: FAILED' "$TDIR/round-$ROUND/PRECHECK.md" && die "The automatic checks failed and the review brings no fix, so this round cannot be approved."
    return 0
  fi
  [ "$(git rev-parse -q --verify "$BRANCH")" = "$fix" ] && return 0   # already taken in an earlier try
  [ "$(git rev-parse -q --verify "$ref")" = "$fix" ] || die "The reviewer's fix $fix was not brought back. Run: bash scripts/cloud-review.sh receive $P $T"
  [ "$(git rev-list --parents -n 1 "$fix")" = "$fix $(git rev-parse "$BRANCH")" ] || die "The reviewer's fix is not a single commit on the reviewed work."
  why="$(small_fix_problem "$fix")"
  if [ -n "$why" ] && reviewer_finishes; then
    [ -z "$(git diff --no-renames --name-only "$BRANCH" "$fix" -- . ":(exclude)$PRODUCT")" ] || die "The reviewer's fix changes files outside the product."
    reviewer_round "$fix" own; unlock; exit 0
  fi
  [ -z "$why" ] || die "$why Send it back to the worker instead."
  lines="$(git diff --no-renames --numstat "$BRANCH" "$fix" | awk '$1=="-"{n+=9999} {n+=$1+$2} END{print n+0}')"
  git -C "$WT" merge -q --ff-only "$fix" || die "Could not add the reviewer's fix to the task's work."
  COMMIT="$(git rev-parse --short "$fix")"; save_state
  say "Added the reviewer's own fix $COMMIT ($lines changed lines)."
}

# Records a reviewer's larger fix as a new round, waiting for a second, fresh (lean) review. "own": the review fixed
# its own findings and approved (the owner's rule of 20 December 2026); its cost is on the review's row, not here.
reviewer_round() { # fix commit, [own]
  local old="$TDIR/round-$ROUND" base before leftovers="" outside lines own="${2:-}" how
  before="$(git rev-parse "$BRANCH")"
  git -C "$WT" merge -q --ff-only "$1" || die "Could not add the reviewer's fix to the task's work."
  base="$(git merge-base main "$BRANCH")" # after the fix, which may have merged main in
  ROUND=$((ROUND + 1)); RDIR="$TDIR/round-$ROUND"; mkdir -p "$RDIR"
  echo "The cloud reviewer of round $((ROUND - 1)) wrote this round's changes. A different, fresh review must approve them." > "$RDIR/BY-REVIEWER"
  { echo "# Report: $T, round $ROUND (by the reviewer of round $((ROUND - 1)))"; echo
    if [ -n "$own" ]; then echo "The reviewer of round $((ROUND - 1)) fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below."
    else echo "The Opus fixer (or the reviewer) made this fix from the review below."; fi
    echo; cat "$old/REVIEW.md"; echo; echo "## Fix commit message"; echo; git log -1 --format=%B "$1"; } > "$RDIR/REPORT.md"
  { echo "# Log book: round $ROUND (made by git)"; echo; git diff --no-renames --name-status "$before" "$1"; } > "$RDIR/LOGBOOK.md"
  how=""; [ -n "$own" ] && how=" (the review's own fix; its cost is on the review's row)"
  echo "Work by the reviewer of round $((ROUND - 1)), commit $1$how. Recorded: $(now)" > "$RDIR/RUN.log"
  # The fixer's own "Run usage:" line (model, tokens, plan, minutes), for the cost log. Not for a review's own fix,
  # which REVIEW.md already logs.
  [ -n "$own" ] || git log -1 --format=%B "$1" | grep -m1 '^Run usage:' >> "$RDIR/RUN.log" || true
  unlock; finish_round; lock
  say "The reviewer's changes need a second review: bash scripts/cloud-review.sh send $P $T"
}

# Records a fix that was made after the review had already sent the round back. Only with REVIEWER-MAY-FINISH.
# Sends a round that failed its automatic checks back to the worker without a review (the owner's automatic flow,
# 15 December 2026), for a round collected before the automatic loop existed. Its next round runs in the loop.
cmd_retry() {
  [ $# -eq 2 ] || die "Usage: retry <project> <task>"
  set_paths "$1" "$2"; load_state "$TDIR"
  [ "$STATUS" = review ] || die "Only a round waiting for review can go back (status: $STATUS)."
  [ ! -f "$TDIR/round-$ROUND/REVIEW.md" ] || die "Round $ROUND already has a review; use verdict."
  grep -qs '^RESULT: FAILED' "$TDIR/round-$ROUND/PRECHECK.md" || die "Round $ROUND did not fail its automatic checks."
  lock; STATUS="changes"; save_state
  commit_records "[$P/$T] round $ROUND: checks failed, back to the worker without a review"; unlock
  say "Start the next round: bash scripts/wf.sh work $P $T --github"
}

cmd_reviewer-fix() {
  [ $# -eq 2 ] || die "Usage: reviewer-fix <project> <task>"
  set_paths "$1" "$2"; load_state "$TDIR"
  [ "$STATUS" = changes ] || [ "$STATUS" = conflict ] || die "This task was not sent back (status: $STATUS)."
  reviewer_finishes || die "The reviewer may not finish this task (no REVIEWER-MAY-FINISH, and no earlier review sent it back)."
  [ -s "$TDIR/round-$ROUND/REVIEW.md" ] || die "Round $ROUND has no review, so there is nothing to fix from."
  [ -d "$WT" ] || die "The task's copy is missing: $WT"
  [ "$(git rev-parse --short "$BRANCH")" = "$COMMIT" ] || die "The work changed after it was handed in."
  local fix ref="refs/reviewer-fixes/$P/$T" b="cloud/$P/$T/r$ROUND/fix"
  git fetch -q origin "+refs/heads/$b:$ref" || die "There is no fix on GitHub yet ($b)."
  fix="$(git rev-parse "$ref")"
  local parents other
  parents="$(git rev-list --parents -n 1 "$fix")"
  if [ "$STATUS" = conflict ]; then
    # The fixer merged main into the task's work and resolved the overlaps: one merge commit whose second parent is
    # on main, and which changes nothing outside the product compared with that commit of main.
    other="${parents##* }"
    [ "$parents" = "$fix $(git rev-parse "$BRANCH") $other" ] && git merge-base --is-ancestor "$other" HEAD ||
      die "The fix is not one merge of main into the reviewed work."
    [ -z "$(git diff --no-renames --name-only "$other" "$fix" -- . ":(exclude)$PRODUCT")" ] || die "The fixer's merge changes files outside the product."
  else
    [ "$parents" = "$fix $(git rev-parse "$BRANCH")" ] || die "The fix is not a single commit on the reviewed work."
    [ -z "$(git diff --no-renames --name-only "$BRANCH" "$fix" -- . ":(exclude)$PRODUCT")" ] || die "The reviewer's fix changes files outside the product."
  fi
  git show --stat --format='%h %s' "$fix"
  lock; reviewer_round "$fix"; unlock
}

# A review may end with "## New mistakes to avoid" ("- " lines): verdict adds the ones not yet listed to the project's
# MISTAKES-TO-AVOID.md, under "## Added by reviews", tagged with the task (the owner's rule, 17 December 2026).
add_review_mistakes() { # review file
  local list="$PDIR/MISTAKES-TO-AVOID.md" line key added=0
  [ -f "$list" ] || return 0
  while IFS= read -r line; do
    line="$(printf '%s' "$line" | tr -d '\r' | sed 's/ *$//')"; [ ${#line} -gt 4 ] || continue
    key="$(printf '%s' "${line#- }" | cut -c1-60)"
    grep -qF -- "$key" "$list" && continue
    grep -q '^## Added by reviews' "$list" || printf '\n## Added by reviews\n' >> "$list"
    [[ "$line" == *"[${T%%-*}]"* ]] || line="$line [${T%%-*}]"
    printf '%s\n' "$line" >> "$list"; added=$((added + 1))
  done < <(awk '/^## New mistakes to avoid/{t=1;next} t&&/^## /{t=0} t&&/^- /' "$1" | head -n 10)
  [ "$added" -eq 0 ] || say "Added $added new mistake(s) to $list."
}

cmd_verdict() {
  [ $# -eq 2 ] || die "Usage: verdict <project> <task>"
  set_paths "$1" "$2"; load_state "$TDIR"
  [ "$STATUS" = review ] || die "This task is not waiting for review (status: $STATUS)."
  local file="$TDIR/round-$ROUND/REVIEW.md" v
  [ -s "$file" ] || die "No review found at $file"
  add_review_mistakes "$file"
  v="$(tr -d '\r*' < "$file" | sed -n 's/^VERDICT: *//p' | tail -n 1 | sed 's/ *$//')"
  lock
  case "$v" in
    "CHANGES REQUIRED")
      STATUS="changes"; FAILED_REVIEWS=$((FAILED_REVIEWS + 1)); save_state
      commit_records "[$P/$T] round $ROUND: review asks for changes"
      say "$P/$T goes back to the worker: bash scripts/wf.sh work $P $T" ;;
    APPROVED)
      [ "$(git rev-parse --short "$BRANCH")" = "$COMMIT" ] || die "The work changed after it was handed in. It must be redone and reviewed."
      take_reviewer_fix "$file"
      commit_records "[$P/$T] round $ROUND: review approved" || die "Could not save the review."
      if git merge -q --no-ff -m "[$P/$T] approved work merged into the product" "$BRANCH" >/dev/null 2>&1; then
        STATUS="approved"; save_state; commit_records "[$P/$T] done"
        git worktree remove --force "$WT" 2>/dev/null || say "Could not delete .wt/$P-$T (a file is open). Safe to delete later."
        git worktree prune; git branch -q -d "$BRANCH" 2>/dev/null
        say "$P/$T is approved and merged."
      elif git rev-parse -q --verify MERGE_HEAD >/dev/null; then
        git merge --abort; STATUS="conflict"; save_state
        commit_records "[$P/$T] overlaps another task, sent back"
        say "$P/$T overlaps another approved task. Run another round: bash scripts/wf.sh work $P $T"
      else die "Git could not merge. Uncommitted edits in $PRODUCT may be in the way."; fi ;;
    *) die "$file must end with 'VERDICT: APPROVED' or 'VERDICT: CHANGES REQUIRED'." ;;
  esac
  unlock
}

# One Claude orchestrator session per project at a time (the owner's request, 16 December 2026). The lock is
# projects/<p>/ORCHESTRATOR.lock on GitHub main, so every session, the owner's main chat and GitHub see it. It is
# pushed without merging: if GitHub's main moved meanwhile, we fetch and check again, so two sessions cannot both win.
# One conversation per job (the owner's rule, 22 December 2026): every step of a conversation sends its whole history
# again, so a long one costs many times a fresh one. The lock names the job; "beat" says when the job is done, and
# "release" makes sure the next conversation can start from a short, current HANDOFF.md.
handoff_problem() { # start of this session (UTC); prints why the next conversation cannot start from HANDOFF.md
  local h="$PDIR/HANDOFF.md" size max="${HANDOFF_MAX_BYTES:-8000}" changed
  [ -f "$h" ] || { echo "there is no $h"; return 0; }
  size="$(wc -c < "$h" | tr -d ' ')"
  [ "$size" -le "$max" ] || { echo "$h is $size bytes; the limit is $max. Move finished things to HANDOFF-HISTORY.md"; return 0; }
  git diff --quiet HEAD -- "$h" || { echo "$h has changes that are not saved yet (wf.sh save $P \"handoff\")"; return 0; }
  changed="$(git log -1 --format=%ct -- "$h")"
  [ "${changed:-0}" -ge "$(date -u -d "$1" +%s 2>/dev/null || echo 0)" ] || echo "$h was not updated since this session began ($1 UTC)"
}

job_done() { [ -n "$1" ] && [ -f "$PDIR/tasks/$1/state" ] && grep -q '^STATUS="approved"' "$PDIR/tasks/$1/state"; }

# What a task's conversation reads, with sizes (the owner's request of 22 December 2026).
reading_list() { # job
  local d="$PDIR/tasks/$1"
  kb() { [ -f "$1" ] && echo "$(( ($(wc -c < "$1") + 1023) / 1024 )) KB" || echo "not there"; }
  echo "What to read (every step sends all you have read again):"
  echo "  - $PDIR/HANDOFF.md ($(kb "$PDIR/HANDOFF.md")), whole. The status is above: do not open STATUS.md."
  [ ! -f "$d/BRIEF.md" ] || echo "  - $d/BRIEF.md ($(kb "$d/BRIEF.md")): only the parts HANDOFF.md names (grep -n '^#' lists them). The builder and the reviewer read it whole, you do not."
  [ ! -f "$PDIR/REVIEW-HELPERS.md" ] || echo "  - $PDIR/REVIEW-HELPERS.md, when a review is due or usage is logged: the part you need (section 1 app tasks, section 2 lessons)."
  echo "  - Not: the diff, the code, test logs, FINDINGS.md or PRECHECK.md of a round. Its review helper reads them and reports in a few lines."
  echo "  - Search, never read whole: HANDOFF-HISTORY.md, PLAN.md, COSTS.md, USAGE.md, docs/WORKFLOW-RULES.md, RUN.log."
  echo "  - Long commands: bash scripts/quiet.sh <name> <command>."
}

session_steps() { # job
  cat <<EOF
This conversation is for one job: $1.

$(now_section)
$(reading_list "$1")

Its steps:
  1. Read what is listed above, and nothing else until a step needs it.
  2. Do the job. Reviews and fixes run in fresh helpers (REVIEW-HELPERS.md). While GitHub works, end your turn: the
     review queue wakes you, and the stall watch reports a build that stops. No checking in between.
     When a review or fix is due, run "beat" first: without a sign of life the notice is sent again after 30 minutes.
     Follow only the review queue (draft pull request ${REVIEW_QUEUE_PR:-of the project}); set no reminders for yourself.
     Each time you begin a new part of the job, first log what the part before it used (wf.sh cost $P meter).
  3. A new request that is not part of this job gets its own conversation.
  4. The job is done when the last review says APPROVED: a script merges it after the full checks (STATUS.md shows it,
     nothing is posted), so do not wait for the merge. Update HANDOFF.md (replace, do not add; history goes to HANDOFF-HISTORY.md), log this
     conversation's last usage and the project chat's (wf.sh cost $P meter; REVIEW-HELPERS.md), save, then: wf.sh orchestrator $P release --name "..."
     --next <next task>. It prints the message that starts the next conversation. Stop following the review queue
     (unsubscribe: it wakes one conversation at a time, and the next one needs it; with no next task, keep following it,
     for problems only). Then stop.
EOF
}

next_message() { # next task
  cat <<EOF
Handover message for whoever starts conversations (in the project: the coordinator):
  Please start a fresh conversation, on the project's default model, with this text:
  "Run ${1:-the job under Next in HANDOFF.md} for project $P in the workflow repository, as its orchestrator, if the owner has approved it
  (HANDOFF.md says so under Next; otherwise ask). First, on main: bash scripts/wf.sh orchestrator $P take --name '<your title>' --job ${1:-<job>}
  and follow the steps it prints. If it is an app task that has not started: compare its brief with the newest code, then
  wf.sh ready (REVIEW-HELPERS.md, 'Preparing the next app task'); it starts by itself."
EOF
}

cmd_orchestrator() {
  set_paths "${1:-}"; local action="${2:-show}" name="" force="" job="" next="" since="" why f i holder beat age stale
  shift 2 2>/dev/null || shift $#
  while [ $# -gt 0 ]; do
    case "$1" in --name) name="${2:-}"; shift 2 || die "--name needs a name" ;; --job) job="${2:-}"; shift 2 || die "--job needs a task" ;; --next) next="${2:-}"; shift 2 || die "--next needs a task" ;; --force) force=1; shift ;; *) die "Unknown option $1" ;; esac
  done
  f="$PDIR/ORCHESTRATOR.lock"; stale="${ORCHESTRATOR_STALE_HOURS:-3}"; local pre
  [ "$(git rev-parse --abbrev-ref HEAD)" = main ] || die "Run this on the main branch of a clone of the workflow."
  case "$action" in show|take|release|beat) ;; *) die "orchestrator: take, release, beat or show" ;; esac
  [ "$action" = show ] || [ -n "$name" ] || die "Give the session's name: --name \"Build Sanad task 16\""
  [ "$action" != take ] || [ -n "$job" ] || die "Say which one job this conversation is for: --job <task> (or a few words). Each job gets its own fresh conversation."
  [[ "$job$next" != *$'\n'* ]] || die "--job and --next take one line."
  for i in 1 2 3 4 5; do
    if has_origin; then
      git fetch -q origin main || die "Cannot reach GitHub."
      git merge -q --ff-only FETCH_HEAD 2>/dev/null || git merge -q --no-edit FETCH_HEAD || die "Cannot take in GitHub's main."
    fi
    holder=""; beat=""
    [ -f "$f" ] && { holder="$(sed -n 's/^NAME=//p' "$f")"; beat="$(sed -n 's/^BEAT=//p' "$f")"; }
    since="$(sed -n 's/^SINCE=//p' "$f" 2>/dev/null)"
    # "take" brings the job; every other step reads it from the lock (a lock from before this rule has none).
    [ "$action" = take ] || job="$(sed -n 's/^JOB=//p' "$f" 2>/dev/null)"
    age=999999
    [ -z "$beat" ] || age=$(( ( $(date -u +%s) - $(date -u -d "$beat" +%s 2>/dev/null || echo 0) ) / 60 ))
    case "$action" in
      show)
        if [ -z "$holder" ]; then echo "No orchestrator session holds $P."; else echo "Held by: $holder${job:+, for $job} (last sign of life $beat UTC, $age minutes ago)"; fi
        return 0 ;;
      take|beat)
        if [ -n "$holder" ] && [ "$holder" != "$name" ] && [ -z "$force" ] && [ "$age" -lt $((stale * 60)) ]; then
          die "Another orchestrator session holds $P: $holder (last sign of life $age minutes ago). Do not run a second one. Ask the owner, or take over with --force only when the owner says so or that session is out of Claude usage."
        fi
        [ "$action" = take ] || [ "$holder" = "$name" ] || die "This session does not hold $P; use take."
        if [ "$action" = take ]; then
          ! job_done "$job" || die "$job is already approved. Take the next job in a fresh conversation."
          why="$(sed -n 's/^JOB=//p' "$f" 2>/dev/null)"
          [ "$holder" != "$name" ] || [ -z "$why" ] || [ "$why" = "$job" ] || [ -n "$force" ] ||
            die "This conversation is for $why. Hand over (release --next $job) and let a fresh conversation do $job."
        fi
        { echo "NAME=$name"; if [ "$holder" = "$name" ] && [ "$action" = beat ]; then sed -n 's/^SINCE=/SINCE=/p' "$f"; else echo "SINCE=$(date -u '+%Y-%m-%d %H:%M')"; fi
          echo "BEAT=$(date -u '+%Y-%m-%d %H:%M')"; [ -z "$job" ] || echo "JOB=$job"; [ -z "$holder" ] || [ "$holder" = "$name" ] || echo "TOOK_OVER_FROM=$holder"; } > "$f.new"
        mv "$f.new" "$f" ;;
      release)
        [ -n "$holder" ] || { echo "Nobody holds $P."; return 0; }
        [ "$holder" = "$name" ] || [ -n "$force" ] || die "$P is held by $holder, not $name."
        if [ "$holder" = "$name" ]; then
          why="$(handoff_problem "$since")"
          if [ -n "$why" ]; then
            [ -z "$job" ] || [ -n "$force" ] || die "Not released: $why. The next conversation starts from that note."
            say "Note for the next conversation: $why."
          fi
        fi
        rm -f "$f" ;;
    esac
    pre="$(git rev-parse HEAD)"
    write_status; git add -A -- "$f" "$PDIR/STATUS.md"
    git diff --cached --quiet || git commit -q -m "[$P] orchestrator: $action by $name" -- "$f" "$PDIR/STATUS.md"
    if ! has_origin || git push -q origin HEAD:refs/heads/main 2>/dev/null; then
      say "$P orchestrator lock: $action by $name"
      case "$action" in
        take) session_steps "$job" ;;
        beat) ! job_done "$job" || say "$job is approved, so this conversation's job is done. Hand over now: update HANDOFF.md, log the usage, then release --next <next task>." ;;
        release) next_message "$next" ;;
      esac
      return 0
    fi
    git reset -q --keep "$pre"; sleep $((i * 2))
  done
  die "Could not update the lock on GitHub after 5 tries."
}

cmd_status() { set_paths "${1:-}"; lock; write_status; unlock; cat "$PDIR/STATUS.md"; }

cmd_save() {
  [ $# -eq 2 ] || die "Usage: save <project> \"message\""
  set_paths "$1"; lock; commit_records "[$P] $2"; unlock; say "Saved."
}

cmd_check() { # is the worker installed, signed in, and able to do headless work?
  local w="${1:-$WORKER}" dir code; valid_name "$w"
  [ -f "scripts/workers/$w.sh" ] || die "No worker file scripts/workers/$w.sh"
  dir="$WT_ROOT/check-$$"; mkdir -p "$dir/.handoff"
  git init -q "$dir"
  cat > "$dir/.handoff/PROMPT.md" <<'EOF'
This is a connection test. In the current folder:
1. Create hello.txt containing exactly: worker ok
2. Run the shell command "git --version" and write its output to .handoff/REPORT.md
Do nothing else.
EOF
  say "Testing worker '$w' with one tiny task..."
  ( cd "$dir" && export WORKER_MODEL WORKER_TIMEOUT GEMINI_AUTH AGY_ARGS_GOOGLE AGY_ARGS_APIKEY OPENCODE_MODEL OPENCODE_VARIANT &&
    WF_ROOT="$ROOT" bash "$ROOT/scripts/workers/$w.sh" ) > "$dir/run.log" 2>&1 < /dev/null
  code=$?; tail -n 20 "$dir/run.log"
  if [ "$code" -eq 0 ] && grep -q 'worker ok' "$dir/hello.txt" 2>/dev/null && grep -q 'git version' "$dir/.handoff/REPORT.md" 2>/dev/null; then
    rm -rf "$dir"; say "PASS: '$w' works headless: it edits files and runs the commands it is allowed to."
  else die "FAIL (exit code $code). Files kept in .wt/check-$$"; fi
}

cmd_quota() {
  [ -n "${LOCALAPPDATA:-}" ] && command -v cygpath >/dev/null && PATH="$PATH:$(cygpath -u "$LOCALAPPDATA")/agy/bin"
  PATH="$PATH:$HOME/.local/bin"
  command -v agy >/dev/null || die "Antigravity CLI (agy) is not installed."
  timeout 60 agy usage </dev/null | grep "^Gemini" || die "Gemini did not report its quota. Is it signed in?"
}

cmd_help() {
  cat <<'EOF'
bash scripts/wf.sh <command>
  apply                        copy the supervisor model from workflow.conf to its agent file
  check [worker]               test that a worker runs on its own
  quota                        show how much Gemini quota is left
  new <project>                create a project folder
  task <project> <NN-name>     create a task folder with an empty brief
  work <project> <task>        run one worker round (--worker NAME, --model MODEL, --extra, --resume .wt/kept/FOLDER,
                               --github: run the opencode worker and the checks on GitHub instead of this computer)
  precheck <project> <task>    run the product's own checks before the review
  collect <project> <task>     bring back a round that ran on GitHub (work ... --github); --wait [MINUTES]
  auto <project> <task>        lessons: work, tester and checks on GitHub, automatic send-backs (3), then ready for review
  test-github <project> <task>   send a finished round to GitHub for its report-only tester and the checks
                               (automatic after "work" when SENIOR-TESTER says report-only); then collect it
  adopt-github <project> <task>  record a round that a cloud session started on GitHub, then collect it as usual
  reviewer-fix <project> <task>  record a fix the cloud reviewer made after sending the round back
  retry <project> <task>       send a round whose checks failed back to the worker without a review
  gh-records <project> [--model M] [task ...]   on GitHub: start the named tasks, then the next step of every task
  verdict <project> <task>     act on REVIEW.md: merge, or send back
  approve-lessons <project> <task>   the reviewer of a lesson set, on its branch: hand the approval to GitHub, which checks and merges
  merge-pick, merge-finish     the steps of merge-approved.yml on GitHub: combine approved work with main, merge it once checked
  ready <project> <task> --after TASK --owner "WORDS, DATE" [--model M]
                               the brief is compared with TASK's code and the owner approved: GitHub starts it when TASK is merged
  status <project>             refresh and show the summary page
  orchestrator <project> take|release|beat|show [--name NAME] [--job TASK] [--next TASK] [--force]
                               one conversation per job: take needs --job and prints the steps; release checks HANDOFF.md
                               (short and current) and prints the message that starts the next conversation;
                               one Claude orchestrator session at a time (lock file on GitHub main): take refuses while
                               another session holds it, unless it is older than ORCHESTRATOR_STALE_HOURS or --force
                               (the owner's main chat taking over when the holder is out of Claude usage)
  cost <project> [--fetch]     rebuild COSTS.csv and COSTS.md (model, tokens, cost, time, result of every run)
  cost <project> add <task> <round> <role> <model> <tokens_in> <tokens_out> <paid_by> <minutes> <result> [cost_usd]
                               log a Claude run (e.g. "Opus reviewer" ... "Duet credit") in CLAUDE-RUNS.csv
  cost <project> meter <conversation> <task> <activity> <input> <cache_read> <cache_write> <output> <cost_usd> <what>
                               log what a Claude conversation used since its last reading, from its session's running
                               totals (REVIEW-HELPERS.md); --baseline only notes where it stands
  save <project> "message"     commit plan, accounts, briefs or final review
EOF
}

cmd="${1:-help}"; [ $# -gt 0 ] && shift
case "$cmd" in
  apply|check|quota|new|task|work|auto|precheck|collect|test-github|adopt-github|gh-records|ci-checks|habits-baseline|guard|reviewer-fix|retry|verdict|approve-lessons|merge-pick|merge-finish|ready|status|orchestrator|cost|save|help) "cmd_$cmd" "$@" ;;
  *) cmd_help; exit 1 ;;
esac
