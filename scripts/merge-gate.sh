#!/usr/bin/env bash
# Merging approved work and starting the next app task by script (the owner's "yes, do that", 22 December 2026).
# Loaded by wf.sh; runs on GitHub in .github/workflows/merge-approved.yml and records.yml. No model is used.
#
# How approved work reaches main:
#   1. An approval arrives. App task: REVIEW.md on cloud/<p>/<t>/rN/review, received by Records. Lesson set: the
#      reviewer runs "wf.sh approve-lessons", which pushes cloud/<p>/<t>/r1/approved.
#   2. merge-pick (job 1) checks the approval again, combines the work with main and uploads the combination.
#   3. Job 2 runs the full checks on that combination, browser tests included, with no secrets and no write access.
#   4. merge-finish (job 3) merges it only if they passed and the product is exactly what was checked, and records it.
# Anything unexpected stops that merge and is posted on the review queue. An approval that merges is only recorded in
# STATUS.md with its time: the queue wakes a paid conversation (the owner's rule, 22 December 2026).
#
# Who can approve: only someone with write access to this repository can push a cloud/ branch or start the workflow. The
# lesson agent works in a fork and has none, and the script refuses a pull request that brings its own REVIEW.md or
# touches anything but its lessons and its run log.

repo_slug() { echo "${GITHUB_REPOSITORY:-$(git remote get-url origin 2>/dev/null | sed -nE 's#.*[:/]([^/:]+/[^/]+)$#\1#p' | sed 's/\.git$//')}"; }
api() { gh api "$@"; }
start_workflow() { # workflow file, name=value ...
  local wf="$1" a=() kv; shift
  for kv in "$@"; do a+=(-f "inputs[${kv%%=*}]=${kv#*=}"); done
  api -X POST "repos/$(repo_slug)/actions/workflows/$wf/dispatches" -f ref=main "${a[@]}" >/dev/null
}
review_verdict() { tr -d '\r*' | sed -n 's/^VERDICT: *//p' | tail -n 1 | sed 's/ *$//'; }
is_lesson_task() { [ -f "$1/REMOTE-AGENT" ] || [ "$(sed -n 2p "$1/SENIOR-TESTER" 2>/dev/null | tr -d ' \r')" = report-only ]; }

# ---------- app tasks ----------
gate_on() { [ "${MERGE_GATE:-no}" = yes ] && on_runner && [ -f "$ROOT/.github/workflows/merge-approved.yml" ]; }
gate_file() { echo "$TDIR/round-$ROUND/MERGE-GATE"; }
gate_get() { sed -n "s/^$1=//p" "$(gate_file)" 2>/dev/null | head -n 1; }
gate_set() { printf 'STATE=%s\nWORK=%s\nTIME=%s\n' "$1" "$2" "$(date -u '+%Y-%m-%d %H:%M')" > "$(gate_file)"; }

# The commit an approval covers: the reviewer's own fix if the review names one, otherwise the round's work.
approved_tip() {
  local fix file="$TDIR/round-$ROUND/REVIEW.md"
  fix="$(tr -d '\r`' < "$file" | sed -n 's/^Reviewer fix commit: *\([0-9a-f]\{40\}\) *$/\1/p' | tail -n 1)"
  if [ -n "$fix" ]; then git rev-parse -q --verify "$fix^{commit}"; else git rev-parse -q --verify "$BRANCH"; fi
}

# The task branch and its working copy, which verdict and reviewer-fix need on a fresh machine.
gate_worktree() {
  git show-ref -q --verify "refs/heads/$BRANCH" || git fetch -q origin "+refs/heads/$BRANCH:refs/heads/$BRANCH" 2>/dev/null ||
    git fetch -q origin "+refs/heads/cloud/$P/$T/r$ROUND/work:refs/heads/$BRANCH" 2>/dev/null || return 1
  [ -d "$WT" ] || { git worktree prune; git worktree add -q "$WT" "$BRANCH"; }
  ! remote_has "cloud/$P/$T/r$ROUND/fix" || git fetch -q origin "+refs/heads/cloud/$P/$T/r$ROUND/fix:refs/reviewer-fixes/$P/$T"
}

# Called by gh_step for an approved app round. 0 = moved on, 1 = waiting, 2 = verdict acts on the review as before
# (a larger fix that becomes a new round, an overlap with main, or a review that cannot be used).
gate_step() {
  local tip fix; tip="$(approved_tip)" || return 2
  if [ "$tip" != "$(git rev-parse "$BRANCH")" ]; then
    [ -z "$(small_fix_problem "$tip")" ] || return 2
  else ! grep -qs '^RESULT: FAILED' "$TDIR/round-$ROUND/PRECHECK.md" || return 2; fi
  if [ "$(gate_get WORK)" = "$tip" ]; then
    [ "$(gate_get STATE)" = failed ] || return 1
    # The checks on the combined code failed. A fix pushed on top of the approved work becomes a new round.
    fix="$(git rev-parse -q --verify "refs/reviewer-fixes/$P/$T")" && [ "$fix" != "$tip" ] &&
      [ "$(git rev-list --parents -n 1 "$fix")" = "$fix $tip" ] || return 1
    lock
    git -C "$WT" merge -q --ff-only "$tip" || { unlock; return 1; }
    COMMIT="$(git rev-parse --short "$tip")"; STATUS="changes"; save_state
    commit_records "[$P/$T] round $ROUND: approved, but the full checks on the combined code failed; a fix is in"; unlock
    push_task; return 0
  fi
  git merge-tree --write-tree HEAD "$tip" >/dev/null 2>&1 || return 2
  lock; gate_set waiting "$tip"; commit_records "[$P/$T] round $ROUND: approved, full checks on the combined code"; unlock
  start_workflow merge-approved.yml "project=$P" || ring "$P/$T is approved, but the merge workflow could not be started. Actions > Merge approved work > Run workflow."
  return 1
}

# ---------- lesson sets ----------
# Checks an approved lesson set. Sets LPR (pull request) and LHEAD (its commit), or WHY and returns 1.
lesson_problem() { WHY="$1"; return 1; }
lesson_check() { # approved commit, main
  local tip="$1" main="$2" agent="${AGENT_ACCOUNT:-sanad-agents}" slug json base f mode dep pr own
  slug="$(repo_slug)"; WHY=""; LPR=""; LHEAD=""; agent="${agent,,}"
  [ -f "$TDIR/REMOTE-AGENT" ] && tester_report_only || { lesson_problem "$T is not a lesson set of the Antigravity agent."; return 1; }
  ! git show "$main:$TDIR/state" 2>/dev/null | grep -q '^STATUS="approved"' || { lesson_problem "$T is already approved and merged."; return 1; }
  for dep in $(task_deps "$TDIR"); do
    [ "$dep" = none ] || git show "$main:$PDIR/tasks/$dep/state" 2>/dev/null | grep -q '^STATUS="approved"' || { lesson_problem "it depends on $dep, which is not merged yet."; return 1; }
  done
  [ "$(git show "$tip:$TDIR/round-1/REVIEW.md" 2>/dev/null | review_verdict)" = APPROVED ] || { lesson_problem "$TDIR/round-1/REVIEW.md does not end with VERDICT: APPROVED."; return 1; }
  json="$(api "repos/$slug/pulls?state=open&base=main&head=$agent:agent/$T&per_page=100")" || { lesson_problem "GitHub did not answer about its pull request."; return 1; }
  pr="$(python3 -I -c '
import json, sys
agent, ref, slug = sys.argv[1:]
ok = [p for p in json.load(sys.stdin) if p["head"]["ref"] == ref and p["base"]["ref"] == "main" and p["state"] == "open"
      and ((p["head"].get("repo") or {}).get("owner") or {}).get("login", "").lower() == agent
      and p["head"]["repo"]["full_name"].lower() != slug.lower()]
print("%d %s" % (ok[0]["number"], ok[0]["head"]["sha"]) if len(ok) == 1 else "")' "$agent" "agent/$T" "$slug" <<< "$json")"
  [[ "$pr" =~ ^[0-9]+\ [0-9a-f]{40}$ ]] || { lesson_problem "there is not exactly one open pull request from $agent on agent/$T."; return 1; }
  LPR="${pr% *}"; LHEAD="${pr#* }"
  # REWRITTEN-HEADS: two pull requests were open when the history was cleaned (23 December 2026). Their commits were made
  # again on the clean history with the same files; the list on main names both. Any other commit stands for itself.
  own="$LHEAD"; pr="$(git show "$main:$PDIR/REWRITTEN-HEADS" 2>/dev/null | sed -n "s/^$LHEAD \([0-9a-f]\{40\}\)$/\1/p" | head -n 1)"
  if [ -n "$pr" ]; then
    LHEAD="$pr"; git cat-file -e "$LHEAD^{commit}" 2>/dev/null || git fetch -q origin "$LHEAD" 2>/dev/null
  fi
  git cat-file -e "$LHEAD^{commit}" 2>/dev/null && git merge-base --is-ancestor "$LHEAD" "$tip" ||
    { lesson_problem "pull request #$LPR has a commit that the review did not include (${LHEAD:0:7})."; return 1; }
  [ "$(api "repos/$slug/commits/$own/statuses?per_page=100" --jq '[.[] | select(.context == "Agent change log")][0] | "\(.state) \(.creator.login)"' 2>/dev/null)" = "success github-actions[bot]" ] ||
    { lesson_problem "the check \"Agent change log\" has not passed on pull request #$LPR."; return 1; }
  git cat-file -e "$main:$PDIR/agent-tester/pr-$LPR-$T.md" 2>/dev/null || { lesson_problem "the lesson tester's findings for pull request #$LPR are not on main."; return 1; }
  # What the agent's own commits may change, then what the whole approved branch may change.
  base="$(git merge-base "$main" "$LHEAD")" && lesson_paths "$base" "$LHEAD" agent || return 1
  base="$(git merge-base "$main" "$tip")" && lesson_paths "$base" "$tip" review || return 1
  f="$(guard_flags "$ROOT" "$base" "$tip" "$PRODUCT" | grep -m1 '^- Guard:')"
  [ -z "$f" ] || { lesson_problem "it weakens a check (${f#- Guard: })"; return 1; }
}
lesson_paths() { # from, to, agent|review
  local meta f mode list="$WT_ROOT/paths-$$"; mkdir -p "$WT_ROOT"
  git diff --raw -z --no-renames --abbrev=40 "$1" "$2" > "$list" || { lesson_problem "git could not list its changes."; return 1; }
  while IFS= read -r -d '' meta && IFS= read -r -d '' f; do
    mode="$(cut -d' ' -f2 <<< "$meta")"
    [ "$mode" = 100644 ] || [ "$mode" = 000000 ] || { lesson_problem "it holds a file that is not a plain file: $f"; return 1; }
    case "$f" in
      *..*) ;;
      "$PRODUCT"/content/academy/*|"$PDIR"/agent-runs/*|"$PDIR"/AGENT-RUNS.md) continue ;;
      "$PRODUCT"/tests/*|"$TDIR"/round-1/REVIEW.md|"$TDIR"/round-1/REPORT.md) [ "$3" = agent ] || continue ;;
    esac
    lesson_problem "$([ "$3" = agent ] && echo "the agent's pull request" || echo "the approved branch") changes a file that a lesson set may not change: $f"; return 1
  done < "$list"
  rm -f "$list"
}

# The mark on an approved commit: a refused one is not tried again until a new one is pushed (or "retry").
lesson_mark() { # commit, pending|success|failure, text
  api -X POST "repos/$(repo_slug)/statuses/$1" -f state="$2" -f context="Merge after approval" -f description="${3:0:135}" \
    ${GITHUB_RUN_ID:+-f "target_url=https://github.com/$(repo_slug)/actions/runs/$GITHUB_RUN_ID"} >/dev/null || say "Could not mark $1."
}
lesson_refuse() { # commit, why
  lesson_mark "$1" failure "Not merged: $2"
  ring "$P/$T is approved but NOT merged: $2 Put it right on the approved branch (cloud/$P/$T/r1/approved) and run wf.sh approve-lessons again."
}

# Run by the reviewer of a lesson set, on the branch that holds the pull request, the fixes and REVIEW.md.
cmd_approve-lessons() {
  [ $# -eq 2 ] || die "Usage: approve-lessons <project> <task> (on the review's branch, everything committed)"
  set_paths "$1" "$2"
  [ -z "$(git status --porcelain)" ] || die "Commit everything first."
  git fetch -q origin main || die "Cannot reach GitHub."
  local tip main; tip="$(git rev-parse HEAD)"; main="$(git rev-parse FETCH_HEAD)"
  lesson_check "$tip" "$main" || die "Not sent: $WHY"
  git push -q --force origin "$tip:refs/heads/cloud/$P/$T/r1/approved" || die "Upload to GitHub failed."
  start_workflow merge-approved.yml "project=$P" || die "Uploaded, but the merge could not be started: Actions > Merge approved work > Run workflow."
  say "$P/$T: approved and sent (pull request #$LPR). GitHub combines it with main, runs the full checks (about 40 minutes) and merges it. STATUS.md shows it; the review queue hears of it only if it stops. Your job is done: do not wait."
}

# ---------- combining ----------
# Merges a commit into the checked-out main, as one merge commit. The two files that lesson sets always both change are
# combined by merge-union.py; any other overlap stops it. Sets WHY and leaves main as it was when it fails.
combine() { # commit, message
  local tip="$1" before base f kind tmp left; WHY=""
  before="$(git rev-parse HEAD)"; base="$(git merge-base HEAD "$tip")" || { WHY="it shares no history with main."; return 1; }
  git merge -q --no-ff --no-commit "$tip" >/dev/null 2>&1
  git rev-parse -q --verify MERGE_HEAD >/dev/null || { git reset -q --hard "$before"; WHY="git could not merge it (nothing new in it?)."; return 1; }
  tmp="$(mktemp -d)"
  for f in "$PDIR/AGENT-RUNS.md" "$PRODUCT/content/academy/practicals.json"; do
    ! git diff --quiet "$base" "$before" -- "$f" && ! git diff --quiet "$base" "$tip" -- "$f" || continue
    kind=runs; [[ "$f" != *.json ]] || kind=practicals
    if ! { git show "$base:$f" > "$tmp/base" && git show "$before:$f" > "$tmp/main" && git show "$tip:$f" > "$tmp/new"; } 2>/dev/null ||
       ! WHY="$(python3 -I "$ROOT/scripts/merge-union.py" "$kind" "$tmp/base" "$tmp/main" "$tmp/new" "$tmp/out" 2>&1)"; then
      WHY="$(basename "$f") could not be combined: ${WHY:-a side is missing}."; break
    fi
    cp "$tmp/out" "$f" && git add -- "$f"
  done
  rm -rf "$tmp"
  left="$(git diff --name-only --diff-filter=U | tr '\n' ' ')"
  [ -n "$WHY" ] || [ -z "$left" ] || WHY="it overlaps main in: $left"
  if [ -n "$WHY" ] || ! git commit -q -m "$2"; then git merge --abort 2>/dev/null; git reset -q --hard "$before"; WHY="${WHY:-git could not save the merge.}"; return 1; fi
}

# ---------- the workflow's steps ----------
out() { echo "$1" >> "${GITHUB_OUTPUT:-/dev/stdout}"; }
upload_candidate() { # kind, approved commit
  local b="cloud/$P/$T/r$ROUND/merge" sha; sha="$(git rev-parse HEAD)"
  git push -q --force origin "$sha:refs/heads/$b" || die "Upload to GitHub failed."
  out "found=yes"; out "kind=$1"; out "task=$T"; out "work=$2"; out "sha=$sha"; say "$P/$T: combined with main as ${sha:0:7}."
}

# Job 1: the first approved piece of work that waits, combined with main. Refuses what does not add up, and goes on.
cmd_merge-pick() { # project [task to try again]
  [ $# -ge 1 ] || die "Usage: merge-pick <project> [task to try again]"
  on_runner || die "merge-pick runs on GitHub (merge-approved.yml)."
  set_paths "$1"; local again="${2:-}" main d b tip seen; main="$(git rev-parse HEAD)"; [ -z "$again" ] || valid_name "$again"
  for d in "$PDIR"/tasks/*/; do
    set_paths "$P" "$(basename "$d")"; load_state "$TDIR"
    [ "$STATUS" = review ] && [ -f "$(gate_file)" ] || continue
    [ "$(gate_get STATE)" = waiting ] || [ "$T" = "$again" ] || continue
    tip="$(gate_get WORK)"
    if gate_worktree && [ "$(approved_tip)" = "$tip" ] && combine "$tip" "[$P/$T] approved work combined with main"; then upload_candidate app "$tip"; return 0; fi
    # Main or the work changed since the approval: Records looks at it afresh (and records an overlap).
    lock; rm -f "$(gate_file)"; commit_records "[$P/$T] round $ROUND: the merge has to be prepared again"; unlock; main="$(git rev-parse HEAD)"
    start_workflow records.yml "project=$P" || ring "$P/$T is approved, but Records could not be started to merge it."
  done
  while read -r _ b; do
    [[ "$b" =~ ^refs/heads/cloud/$P/([a-z0-9][a-z0-9-]*)/r1/approved$ ]] && [ -d "$PDIR/tasks/${BASH_REMATCH[1]}" ] || continue
    set_paths "$P" "${BASH_REMATCH[1]}"; load_state "$TDIR"; [ "$STATUS" != approved ] || continue; ROUND=1
    git fetch -q origin "+$b:refs/approved/$P/$T" || continue; tip="$(git rev-parse "refs/approved/$P/$T")"
    seen="$(api "repos/$(repo_slug)/commits/$tip/statuses?per_page=100" --jq '[.[] | select(.context == "Merge after approval")][0].state // ""')" || die "GitHub did not answer about $T."
    [ "$seen" != failure ] || [ "$T" = "$again" ] || continue
    if lesson_check "$tip" "$main" && combine "$tip" "[$P/$T] approved lessons combined with main (agent pull request #$LPR)"; then
      lesson_mark "$tip" pending "Full checks on the lessons combined with main"; upload_candidate lessons "$tip"; return 0
    fi
    lesson_refuse "$tip" "$WHY"
  done < <(git ls-remote origin "refs/heads/cloud/$P/*/r1/approved")
  say "Nothing waits to be merged."; out "found=no"
}

# Job 3: merges what job 2 checked, or says why not.
cmd_merge-finish() {
  [ $# -eq 7 ] || die "Usage: merge-finish <project> app|lessons <task> <approved commit> <combined commit> <result of the checks job> <PRECHECK.md>"
  on_runner || die "merge-finish runs on GitHub (merge-approved.yml)."
  set_paths "$1" "$3"; local kind="$2" work="$4" sha="$5" result="$6" pre="$7" tree i state url
  [[ "$work$sha" =~ ^[0-9a-f]{80}$ ]] || die "Bad commit id."
  url="https://github.com/$(repo_slug)/actions/runs/${GITHUB_RUN_ID:-}"
  git cat-file -e "$sha^{commit}" 2>/dev/null || git fetch -q origin "$sha" || die "The combined commit is gone."
  tree="$(git rev-parse "$sha:$PRODUCT")"; load_state "$TDIR"
  [ "$kind" = app ] || { ROUND=1; git fetch -q origin "+refs/heads/cloud/$P/$T/r1/approved:refs/approved/$P/$T" || die "The approved branch is gone."; }
  if [ "$result" != success ] || [ "$(grep '^RESULT: ' "$pre" 2>/dev/null | tail -n 1)" != "RESULT: PASSED" ]; then
    local what="the full checks on the work combined with main failed"; grep -qs '^RESULT: FAILED' "$pre" || what="the full checks on the work combined with main did not finish"
    if [ "$kind" = lessons ]; then lesson_refuse "$work" "$what ($url)."
    else
      [ "$STATUS" = review ] && [ "$(gate_get WORK)" = "$work" ] || die "The task moved on meanwhile."
      lock; gate_set failed "$work"; [ ! -f "$pre" ] || cp "$pre" "$TDIR/round-$ROUND/MERGE-CHECK.md"
      commit_records "[$P/$T] round $ROUND: approved, not merged: the full checks did not pass"; unlock
      ring "Fix due: $P/$T round $ROUND is approved but NOT merged: $what ($url; $TDIR/round-$ROUND/MERGE-CHECK.md). If the code is wrong: one commit with the fix on top of $work, pushed to cloud/$P/$T/r$ROUND/fix; it then gets a lean re-review. If only GitHub hiccuped: Actions > Merge approved work > Run workflow, with $T under \"again\". $(beat_first)"
    fi
    return 0
  fi
  if [ "$kind" = app ]; then
    [ "$STATUS" = review ] && [ "$(gate_get WORK)" = "$work" ] || die "The task moved on meanwhile."
    gate_worktree && [ "$(approved_tip)" = "$work" ] || die "The approved work of $T could not be fetched as it was checked."
    i="$(git merge-tree --write-tree HEAD "$work" | head -n 1)"
    if [ "$(git rev-parse -q --verify "$i:$PRODUCT")" != "$tree" ]; then merge_again; return 0; fi
    gate_set passed "$work"; cp "$pre" "$TDIR/round-$ROUND/MERGE-CHECK.md"
    ( cmd_verdict "$P" "$T" ) || { ring "$P/$T is approved and passed its checks, but could not be merged: see $url"; return 1; }
    push_task
  else
    for i in 1 2 3 4 5; do
      git fetch -q origin main && git reset -q --hard FETCH_HEAD || die "Cannot reach GitHub."
      [ "$(git rev-parse "refs/approved/$P/$T")" = "$work" ] || die "A newer approval is there; it gets its own run."
      lesson_check "$work" HEAD && combine "$work" "[$P/$T] approved lessons merged into the product (agent pull request #$LPR)" || { lesson_refuse "$work" "$WHY"; return 0; }
      if [ "$(git rev-parse "HEAD:$PRODUCT")" != "$tree" ]; then git reset -q --hard FETCH_HEAD; merge_again; return 0; fi
      STATUS="approved"; ROUND=1; FAILED_REVIEWS=0; TASK_WORKER="agent"; TASK_MODEL="${AGENT_LESSON_MODEL:-Gemini (Antigravity)}"
      COMMIT="$(git rev-parse --short "$work")"; PID=""; save_state
      cp "$pre" "$TDIR/round-1/MERGE-CHECK.md"; add_review_mistakes "$TDIR/round-1/REVIEW.md"; cost_note; write_status
      git add -- "$PDIR" && git commit -q -m "[$P/$T] done" || die "Could not save the records."
      ! git push -q origin HEAD:refs/heads/main 2>/dev/null || break
      sleep $((i * 3))
    done
    lesson_mark "$work" success "Merged"
    # GitHub closes the pull request by itself only when its own commit reached main (not for REWRITTEN-HEADS).
    ! git show "HEAD:$PDIR/REWRITTEN-HEADS" 2>/dev/null | grep -q " $LHEAD$" ||
      api -X PATCH "repos/$(repo_slug)/pulls/$LPR" -f state=closed >/dev/null || say "Close pull request #$LPR by hand: its lessons are merged."
  fi
  git fetch -q origin main; state="$(git show "FETCH_HEAD:$TDIR/state" 2>/dev/null)"
  grep -q '^STATUS="approved"' <<< "$state" || { ring "$P/$T passed its checks, but GitHub's main did not take the merge: see $url"; return 1; }
  git push -q origin --delete "refs/heads/cloud/$P/$T/r$ROUND/merge" 2>/dev/null
  # Only for a task whose conversation was told to wait for this post (27-studio-plans).
  [ ! -f "$TDIR/KEEP-APPROVAL-POST" ] || ring "$P/$T is APPROVED and merged. The conversation that ran it now hands over (wf.sh orchestrator $P release prints how); the next task gets a fresh one."
  say "$P/$T is approved and merged."
  # Records starts the next app task, if one is ready.
  [ "$kind" != app ] || start_workflow records.yml "project=$P" || ring "Records could not be started after $T was merged, so the next app task has not started."
}
merge_again() {
  say "The product on main changed while the checks ran, so they run again on the new combination."
  start_workflow merge-approved.yml "project=$P" "again=$T" || ring "$P/$T has to be checked again with the newest main, but the workflow could not be started."
}

# ---------- the next app task ----------
# READY-TO-START in a task's folder: its brief was compared with the newest code and the owner approved the start.
# Written by "wf.sh ready", by the conversation that prepared the task, never by a guess of this script.
ready_get() { sed -n "s/^$2=//p" "$PDIR/tasks/$1/READY-TO-START" 2>/dev/null | head -n 1; }
last_app_task() { # the app task merged last
  local d
  for d in "$PDIR"/tasks/*/; do is_lesson_task "$d" || { load_state "${d%/}"; [ "$STATUS" != approved ] || echo "$UPDATED $(basename "$d")"; }; done | sort | tail -n 1 | cut -d' ' -f3
}
app_task_busy() { # prints an app task that is neither finished nor unstarted
  local d
  for d in "$PDIR"/tasks/*/; do is_lesson_task "$d" && continue; load_state "${d%/}"; case "$STATUS" in planned|approved) ;; *) basename "$d"; return 0 ;; esac; done; return 1
}

cmd_ready() { # project task --after TASK --owner "words, date" [--model MODEL]
  [ $# -ge 2 ] || die "Usage: ready <project> <task> --after <app task its brief was compared with> --owner \"<the owner's words and date>\" [--model MODEL]"
  set_paths "$1" "$2"; shift 2; local after="" owner="" model="opencode-go/deepseek-v4.1-flash"
  while [ $# -gt 0 ]; do case "$1" in
    --after) after="${2:-}" ;; --owner) owner="${2:-}" ;; --model) model="${2:-}" ;; *) die "Unknown option $1" ;; esac; shift 2 || die "$1 needs a value"; done
  load_state "$TDIR"; [ "$STATUS" = planned ] || die "$T has already been started."
  ! is_lesson_task "$TDIR" || die "$T is a lesson set; the Antigravity agent starts it."
  [ -s "$TDIR/SENIOR-TESTER" ] || die "Add $TDIR/SENIOR-TESTER first (the tester's model name)."
  ! grep -q FILL-IN "$TDIR/BRIEF.md" || die "BRIEF.md still has FILL-IN parts."
  [ ! -f "$TDIR/WAITS-FOR-OWNER" ] || die "$T waits for the owner: $(head -n 1 "$TDIR/WAITS-FOR-OWNER")"
  [ -n "$owner" ] && [[ "$owner$model$after" != *$'\n'* ]] || die "Say with --owner when and in which words the owner approved starting $T. If they have not, ask."
  [[ "$model" =~ ^[A-Za-z0-9._/:-]+$ ]] || die "Not a model name: $model"
  [ -n "$after" ] && [ -f "$PDIR/tasks/$after/BRIEF.md" ] || die "Say with --after which app task's code the brief was compared with."
  lock; printf 'CHECKED_AFTER=%s\nMODEL=%s\nOWNER=%s\n' "$after" "$model" "$owner" > "$TDIR/READY-TO-START"
  commit_records "[$P/$T] ready: starts by itself once what it needs is merged"; unlock
  say "$P/$T starts by itself once $after and its other dependencies are merged and no app task is running."
  has_origin && start_workflow records.yml "project=$P" || say "Records was not started; it starts with the next step on GitHub."
}

# At the end of every Records run: starts the first ready app task when no other app task runs.
start_next() {
  local d t dep after last why busy; ! busy="$(app_task_busy)" || return 0
  for d in "$PDIR"/tasks/*/; do
    t="$(basename "$d")"; [ -f "$d/READY-TO-START" ] || continue
    load_state "${d%/}"; [ "$STATUS" = planned ] && [ ! -f "$d/WAITS-FOR-OWNER" ] || continue
    for dep in $(task_deps "${d%/}"); do
      [ "$dep" = none ] || grep -qs '^STATUS="approved"' "$PDIR/tasks/$dep/state" || continue 2
    done
    after="$(ready_get "$t" CHECKED_AFTER)"; last="$(last_app_task)"; why=""
    [ -n "$(ready_get "$t" OWNER)" ] || why="it names no approval by the owner"
    # The task it was compared with is not merged yet: wait. Another one was merged since: compare again.
    if [ -z "$why" ] && [ "$after" != "$last" ]; then
      grep -qs '^STATUS="approved"' "$PDIR/tasks/$after/state" || continue
      why="its brief was compared with the code after $after, and $last was merged since"
    fi
    if [ -z "$why" ]; then
      bash "$ROOT/scripts/wf.sh" work "$P" "$t" --worker opencode --model "$(ready_get "$t" MODEL)" --github && return 0
      why="the start failed; see the Records run"
    fi
    # Not tried again by itself: "wf.sh ready" makes it ready anew.
    set_paths "$P" "$t"; lock; mv "$TDIR/READY-TO-START" "$TDIR/START-STOPPED"; echo "WHY=$why" >> "$TDIR/START-STOPPED"
    commit_records "[$P/$t] not started: $why"; unlock
    ring "$P/$t was ready but has NOT started: $why. Put it right, then run wf.sh ready again."
    return 0
  done
}

# ---------- lines for STATUS.md ----------
merged_lately() { # approved tasks, newest first, with the time
  local d
  for d in "$PDIR"/tasks/*/; do load_state "${d%/}"; [ "$STATUS" != approved ] || printf '%s\t%s\n' "$UPDATED" "$(basename "$d")"; done |
    sort -r | head -n 5 | awk -F'\t' '{ printf "%s%s (%s)", (NR > 1 ? ", " : " "), $2, $1 }'
}
gate_words() { # task folder; the state of an approved round that is not merged yet
  local f="$1/round-$ROUND/MERGE-GATE" s; s="$(sed -n 's/^STATE=//p' "$f" 2>/dev/null)"
  case "$s" in
    waiting) echo "approved $(sed -n 's/^TIME=//p' "$f") UTC; the full checks run on it combined with main, then it merges by itself" ;;
    failed) echo "approved, but not merged: the full checks combined with main did not pass; fix due" ;;
    *) echo "waiting for review" ;;
  esac
}
