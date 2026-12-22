#!/usr/bin/env bash
# Two (or more) builders on one task, then a joining builder (the owner's rule, 22 December 2026, for task 28).
# A task is built this way only when its folder has PART-1.md, PART-2.md (more if needed) and PART-JOIN.md. Every other
# task is built by one builder, as before.
#
# How a round runs on GitHub (.github/workflows/opencode-round.yml):
#   1. cloud/<p>/<t>/rN-p1/start, rN-p2/start: the builders work at the same time, each in its own copy, from the same
#      code. A builder that stops is restarted as usual. No tester and no checks job: a builder runs wf-check itself.
#   2. A builder that is done leaves its work on cloud/<p>/<t>/rN-pK/done. The one that ends last joins the parts and
#      starts rN/start: the joining builder, on both builders' work. From there the round is an ordinary one: one
#      tester, one run of the full checks, the tester's fix step if needed, rN/result, one Opus review.
#   3. If a builder stops for good (an OpenCode limit, for example), the others still finish. Then the round ends as
#      failed, with every builder's work kept. The task's next round keeps the finished parts and goes on with the
#      stopped one from where it was; if only the joining builder stopped, the next round starts at the joining.
#
#   split-build.sh start <worker copy> <task folder> <round>   (wf.sh, after it wrote .handoff in the worker copy)
#   split-build.sh part-end <checkout of the part's start commit> <artifacts folder>   (github-round.sh next)
#       prints "continued" (another builder still works, or the joining builder was started) or "stopped" (the round
#       ended as failed and its result was pushed).
# DISPATCH=yes also starts the GitHub workflow by hand: pushes made with a workflow's own token start nothing.
set -uo pipefail
note() { echo "$*" >&2; }
fail() { echo "ERROR: $*" >&2; exit 1; }
as_workflow() { git -c user.name="Agent Workflow" -c user.email="agent-workflow@localhost" "$@"; }
value() { sed -n "s/^$2=//p" "$1" 2>/dev/null | head -n 1 | tr -d '\r'; }

dispatch() { # branch
  [ "${DISPATCH:-}" = yes ] || return 0
  local i
  for i in 1 2 3; do gh workflow run opencode-round.yml --ref "$1" >&2 && return 0; sleep "${RETRY_WAIT:-10}"; done
  note "Could not start $1 on GitHub; the stall alert will say so."; return 1
}

commit_with() { # parent, folder in the commit, local folder, message, [commit the workflow's own files come from]
  local idx f blob tree; idx="$(mktemp -u)"
  export GIT_INDEX_FILE="$idx"
  git read-tree "$1" || { unset GIT_INDEX_FILE; return 1; }
  if [ -n "${5:-}" ]; then
    for f in .github scripts templates; do
      git rm -r -q --cached --ignore-unmatch -- "$f"
      ! git cat-file -e "$5:$f" 2>/dev/null || git read-tree --prefix="$f/" "$5:$f"
    done
  fi
  for f in "$3"/*; do
    [ -f "$f" ] || continue
    blob="$(git hash-object -w "$f")" && git update-index --add --cacheinfo "100644,$blob,$2/$(basename "$f")" || { unset GIT_INDEX_FILE; return 1; }
  done
  tree="$(git write-tree)"; unset GIT_INDEX_FILE; rm -f "$idx"
  [ -n "$tree" ] && as_workflow commit-tree "$tree" -p "$1" -m "$4"
}

with_role() { # prompt, file with the role's text -> the prompt with that text between the part markers
  awk -v role="$2" '/^<!-- part:begin -->$/ { print; while ((getline l < role) > 0) print l; skip = 1 }
    /^<!-- part:end -->$/ { skip = 0 } !skip && !/^<!-- part:begin -->$/' "$1"
}

builder_role() { # hand-off folder, part, number of parts, [note about earlier work]
  echo "# THIS TASK IS BUILT IN PARTS: YOU ARE BUILDER $2 OF $3"
  echo "The brief below describes the whole task. Other builders do the other parts at the same time, in their own copies; you cannot see their work and they cannot see yours. A joining builder then puts the parts together, and a tester and a reviewer check the whole. Your own instructions come first; where they and the brief's build order differ, follow yours."
  echo "- Do only your part, and all of it. Leave nothing of your part to the joining builder."
  echo "- A file your instructions give to somebody else is not yours to change, however small the change. Write what you need there in REPORT.md under the heading \"For the joining builder\": the file, the exact lines, and why. Write that heading even when there is nothing (\"Nothing\")."
  echo "- Do not work around a missing piece of another part with a copy, a stand-in in the product, or a skipped test."
  echo "- LOGBOOK.md lists every file you changed. In MISTAKES-CHECK.md answer every item for your part."
  [ -z "${4:-}" ] || { echo; echo "## $4"; }
  echo; cat "$1/PART-$2.md"; echo; echo "---"
}

join_role() { # hand-off folder, number of parts, file with conflicts, file with files both changed, [resumed]
  echo "# THIS TASK WAS BUILT IN PARTS: YOU ARE THE JOINING BUILDER"
  echo "$2 builders each built a part at the same time. Their work is already together in the product folder; do not start over. Their reports, log books and mistakes checks are in .handoff/: PART-1-REPORT.md, PART-1-LOGBOOK.md, PART-1-MISTAKES-CHECK.md, and the same for the other parts. Read every REPORT.md first: the part \"For the joining builder\" is work for you."
  [ -z "${5:-}" ] || echo "An earlier joining run stopped before it finished; its files are in the product folder too. Check them, search for clash markers that are left (<<<<<<<), then finish what is missing."
  if [ -s "$3" ]; then
    echo; echo "## Files where the parts clash (fix these first)"
    echo "Both builders changed the same lines. Search the whole product folder for the markers <<<<<<<, ======= and >>>>>>>, keep what both parts need, and leave no marker. A file without markers in this list was deleted by one part and changed by another, or is not text: decide from the reports."
    sed 's/^/- /' "$3"
  fi
  if [ -s "$4" ]; then
    echo; echo "## Files more than one builder changed (joined without a clash; check that both changes still work)"
    sed 's/^/- /' "$4"
  fi
  echo; echo "## Checks in this run"
  echo "wf-check runs every check, the browser tests on phone, tablet and desktop included (about 25 minutes). While you work, list the test files you need, one per line from the product folder, in .handoff/QUICK-TESTS.txt: wf-check then runs only the typecheck, the lint and those tests. Before you hand back, save that file with nothing in it and run the full wf-check once."
  echo "REPORT.md covers your own work; the parts' reports are added to it by the workflow. MISTAKES-CHECK.md answers every item for the WHOLE task: start from the parts' files, and correct what is no longer true."
  echo; cat "$1/PART-JOIN.md"; echo; echo "---"
}

# Puts one commit's changes since its base on top of another commit. Prints the new commit; fails on a clash.
move_work() { # old base, work, new base, message
  local tree; tree="$(git merge-tree --write-tree --no-messages --merge-base="$1" "$3" "$2" 2>/dev/null)" || return 1
  as_workflow commit-tree "$tree" -p "$3" -m "$4"
}

export_folder() { # commit, folder in it, local folder
  local f; mkdir -p "$3"
  while IFS= read -r f; do git show "$1:$f" > "$3/$(basename "$f")"; done < <(git ls-tree --name-only "$1" "$2/" 2>/dev/null)
}

# Joins the parts when all are done. Runs after every builder that ends; the one that ends last does the work. If two
# end at the same moment, both may get here: the start branch can be created only once, so only one of them starts it.
try_join() { # branch stem (cloud/p/t/rN), base commit, number of parts, hand-off folder, commit with the workflow's files, [joined commit of a stopped run]
  local b="$1" base="$2" n="$3" hand="$4" tooling="$5" resumed="${6:-}" k tmp work acc="" tree code bad="" new names p t round
  tmp="$(mktemp -d)"; p="$(cut -d/ -f2 <<< "$b")"; t="$(cut -d/ -f3 <<< "$b")"; round="${b##*/r}"
  : > "$tmp/conflicts"; : > "$tmp/changed"; mkdir -p "$tmp/hand"
  for ((k = 1; k <= n; k++)); do
    git fetch -q --depth=2 origin "+refs/heads/$b-p$k/done:refs/split/p$k" 2>/dev/null || { note "Builder $k is not done yet."; echo continued; return; }
  done
  git cat-file -e "$base^{commit}" 2>/dev/null || git fetch -q --depth=1 origin "$base" 2>/dev/null || { note "The round's base commit is missing."; return 1; }
  for f in "$hand"/PROMPT.md "$hand"/MISTAKES-LIST.md "$hand"/PART-*; do [ ! -f "$f" ] || cp "$f" "$tmp/hand/"; done
  for ((k = 1; k <= n; k++)); do
    export_folder "refs/split/p$k" .github-round "$tmp/p$k"
    { echo "## Round $round, attempt 1, builder $k of $n"; cat "$tmp/p$k/RUN.log"; echo; } >> "$tmp/hand/HISTORY.md"
    [ "$(cat "$tmp/p$k/FINISHED" 2>/dev/null)" = true ] || bad="$bad $k"
    for f in REPORT.md LOGBOOK.md MISTAKES-CHECK.md; do [ ! -s "$tmp/p$k/$f" ] || cp "$tmp/p$k/$f" "$tmp/hand/PART-$k-$f"; done
  done
  if [ -n "$bad" ]; then
    # The round ends as failed. The builders' work stays on their "done" branches for the next round (start, below).
    mkdir -p "$tmp/result"; cp "$tmp/hand/HISTORY.md" "$tmp/result/RUN.log"; echo 1 > "$tmp/result/EXIT"
    echo "SPLIT: builder$bad of $n stopped for good; every builder's work is kept. Start the task again (after the limit resets, if that was the cause): finished parts are kept and the stopped one goes on from where it was." >> "$tmp/result/RUN.log"
    new="$(commit_with "$base" .github-round "$tmp/result" "Result of $b: builder$bad stopped")" &&
      git push -q --force origin "$new:refs/heads/$b/result" >&2 || return 1
    echo stopped; return
  fi
  echo "## Round $round, attempt 1, the joining builder" >> "$tmp/hand/HISTORY.md"
  if [ -n "$resumed" ]; then work="$resumed"
  else
    for ((k = 1; k <= n; k++)); do
      work="$(git rev-parse "refs/split/p$k^")"; git diff --name-only "$base" "$work" >> "$tmp/changed"
      if [ -z "$acc" ]; then acc="$work"; continue; fi
      names="$(git merge-tree --write-tree --name-only --no-messages --merge-base="$base" "$acc" "$work")"; code=$?
      [ "$code" -le 1 ] || { note "The parts could not be joined (git exit $code)."; return 1; }
      tree="$(head -n 1 <<< "$names")"; tail -n +2 <<< "$names" | sed '/^$/d' >> "$tmp/conflicts"
      acc="$(as_workflow commit-tree "$tree" -p "$base" -m "[$p/$t] round $round: parts joined so far")" || return 1
    done
    # One commit on the round's base, whatever the builders' own commits looked like.
    work="$(as_workflow commit-tree "$acc^{tree}" -p "$base" -m "[$p/$t] round $round: work by $n builders, joined")" || return 1
  fi
  sort "$tmp/changed" | uniq -d | grep -vxF -f "$tmp/conflicts" > "$tmp/both"
  join_role "$tmp/hand" "$n" "$tmp/conflicts" "$tmp/both" "$resumed" > "$tmp/role"
  with_role "$hand/PROMPT.md" "$tmp/role" > "$tmp/hand/PROMPT.md"
  { cat "$hand/PART-JOIN.env"; echo "BASE=$base"; echo "GUARD_BASE=$base"; echo "JOIN=yes"; } > "$tmp/hand/job.env"
  rm -f "$tmp/hand/PART-JOIN.env"
  new="$(commit_with "$work" .handoff "$tmp/hand" "[$p/$t] round $round: start of the joining builder on GitHub" "$tooling")" || return 1
  if git push -q --force-with-lease="refs/heads/$b/start:" origin "$new:refs/heads/$b/start" 2>/dev/null; then
    dispatch "$b/start"; note "All $n parts are joined; the joining builder starts ($b/start)."
  elif git ls-remote --exit-code -q origin "refs/heads/$b/start" >/dev/null 2>&1; then note "The joining builder was already started."
  else note "Could not push $b/start."; return 1; fi
  echo continued
}

start() { # worker copy, task folder, round
  local wt="$1" tdir="$2" round="$3" hand p t b old n=0 k base tmp new text prev obase resumed="" finished=0 part_start
  tdir="$(cd "$tdir" && pwd)" || fail "No task folder."; cd "$wt" || exit 1
  hand="$PWD/.handoff"; p="$(value "$hand/job.env" P)"; t="$(value "$hand/job.env" T)"; b="cloud/$p/$t/r$round"; old="cloud/$p/$t/r$((round - 1))"
  while [ -s "$tdir/PART-$((n + 1)).md" ]; do n=$((n + 1)); done
  [ "$n" -ge 2 ] && [ -s "$tdir/PART-JOIN.md" ] || fail "A split task needs PART-1.md, PART-2.md and PART-JOIN.md."
  grep -qx '<!-- part:begin -->' "$hand/PROMPT.md" || fail "The prompt has no place for the builders' roles."
  ! grep -l FILL-IN "$tdir"/PART-*.md >&2 || fail "A role file still has FILL-IN parts."
  base="$(git rev-parse HEAD)"; tmp="$(mktemp -d)"
  cp "$tdir"/PART-*.md "$hand/"; cp "$hand/job.env" "$hand/PART-JOIN.env"
  # Leftovers of an upload of this same round that failed halfway.
  for k in start result $(seq 1 "$n" | sed 's/.*/p&/'); do
    case "$k" in p*) git push -q origin ":refs/heads/$b-$k/done" 2>/dev/null ;; *) git push -q origin ":refs/heads/$b/$k" 2>/dev/null ;; esac
  done
  for ((k = 1; k <= n; k++)); do
    mkdir -p "$tmp/$k"; cp "$hand"/PROMPT.md "$hand"/PART-* "$tmp/$k/"; [ ! -f "$hand/MISTAKES-LIST.md" ] || cp "$hand/MISTAKES-LIST.md" "$tmp/$k/"
    text=""; part_start="$base"
    # The round before stopped: keep what this builder had (a round that was reviewed is never built again).
    if git fetch -q origin "+refs/heads/$old-p$k/done:refs/split/old$k" 2>/dev/null; then
      obase="$(git show "refs/split/old$k:.github-round/BASE" 2>/dev/null | tr -dc '0-9a-f')"; prev=""
      [ -z "$obase" ] || prev="$(move_work "$obase" "refs/split/old$k^" "$base" "[$p/$t] round $round: earlier work of builder $k")" || prev=""
      if [ -n "$prev" ] && [ "$(git show "refs/split/old$k:.github-round/FINISHED")" = true ]; then
        export_folder "refs/split/old$k" .github-round "$tmp/done$k"; echo "$base" > "$tmp/done$k/BASE"
        echo "Builder $k had finished in round $((round - 1)); its work is used again." > "$tmp/done$k/RUN.log"
        new="$(commit_with "$prev" .github-round "$tmp/done$k" "Builder $k of $b: done in the round before")" &&
          git push -q --force origin "$new:refs/heads/$b-p$k/done" || fail "Upload to GitHub failed."
        finished=$((finished + 1)); echo "Builder $k: finished in the round before, kept."; continue
      elif [ -n "$prev" ]; then part_start="$prev"; text="An earlier run of your part stopped before it finished. Its files are already in the product folder: do not start over, check them, finish what is missing, then write the hand-off files."
      else echo "Builder $k: its earlier work clashes with the newest code, so this part starts again."; fi
    fi
    builder_role "$hand" "$k" "$n" "$text" > "$tmp/role"; with_role "$hand/PROMPT.md" "$tmp/role" > "$tmp/$k/PROMPT.md"
    # No tester for a part: one tester, one full check and one review look at the joined work.
    { grep -vE '^TESTER' "$hand/job.env"; echo "PART=$k"; echo "PARTS=$n"; echo "BASE=$base"; } > "$tmp/$k/job.env"
    new="$(commit_with "$part_start" .handoff "$tmp/$k" "[$p/$t] round $round: start of builder $k on GitHub" "$base")" &&
      git push -q --force origin "$new:refs/heads/$b-p$k/start" || fail "Upload to GitHub failed."
    dispatch "$b-p$k/start"; echo "Builder $k: started ($b-p$k/start)."
  done
  if [ "$finished" -eq "$n" ]; then
    # Only the joining builder had stopped: go on from its files (rN/result holds them on the old base).
    if git fetch -q origin "+refs/heads/$old/result:refs/split/oldresult" 2>/dev/null && git ls-remote --exit-code -q origin "refs/heads/$old/start" >/dev/null 2>&1; then
      resumed="$(move_work "refs/split/oldresult^^" "refs/split/oldresult^" "$base" "[$p/$t] round $round: the joined work so far")" || resumed=""
    fi
    [ "$(try_join "$b" "$base" "$n" "$hand" "$base" "$resumed")" = continued ] || fail "The joining builder could not be started."
    echo "Joining builder: started ($b/start)."
  fi
}

part_end() { # checkout of the part's start commit, artifacts folder
  local wt="$1" in="$2" env p t round k n base work b tmp new hand
  cd "$wt" || exit 1; tmp="$(mktemp -d)"; hand="$tmp/hand"; export_folder HEAD .handoff "$hand"; env="$hand/job.env"
  p="$(value "$env" P)"; t="$(value "$env" T)"; round="$(value "$env" ROUND)"; k="$(value "$env" PART)"; n="$(value "$env" PARTS)"; base="$(value "$env" BASE)"
  [[ "$p/$t" =~ ^[a-z0-9-]+/[a-z0-9-]+$ && "$round$k$n" =~ ^[0-9]+$ && "$base" =~ ^[0-9a-f]{40}$ ]] || fail "The part's job.env is not valid."
  b="cloud/$p/$t/r$round"
  work="$(cat "$in/worker/WORK" 2>/dev/null)"; [ -n "$work" ] || work="$(git rev-parse HEAD~1)"
  [ ! -f "$in/worker/work.bundle" ] || git fetch -q "$in/worker/work.bundle" "$work" 2>/dev/null
  mkdir -p "$tmp/done"; echo "$base" > "$tmp/done/BASE"
  for f in REPORT.md LOGBOOK.md MISTAKES-CHECK.md GATE.md; do [ ! -s "$in/worker/$f" ] || cp "$in/worker/$f" "$tmp/done/"; done
  { cat "$hand/HISTORY.md" 2>/dev/null; cat "$in/worker/RUN.log" 2>/dev/null || echo "The builder's job ended without a result."; } > "$tmp/done/RUN.log"
  if [ "$(cat "$in/worker/FINISHED" 2>/dev/null)" = true ]; then echo true; else echo false; fi > "$tmp/done/FINISHED"
  new="$(commit_with "$work" .github-round "$tmp/done" "Builder $k of $b: $([ "$(cat "$tmp/done/FINISHED")" = true ] && echo done || echo stopped)")" &&
    git push -q --force origin "$new:refs/heads/$b-p$k/done" >&2 || fail "Could not keep the builder's work."
  try_join "$b" "$base" "$n" "$hand" HEAD
}

case "${1:-}" in
  start) shift; start "$@" ;;
  part-end) shift; DISPATCH=yes part_end "$@" ;;
  *) sed -n '2,26p' "$0"; exit 1 ;;
esac
