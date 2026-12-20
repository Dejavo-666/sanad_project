#!/usr/bin/env bash
# Runs on a GitHub machine, from .github/workflows/opencode-round.yml. Never run it on your own computer.
#   github-round.sh worker <tools folder> <worker copy> <output folder>
#       runs one OpenCode round in the worker copy, as "wf.sh work" does on the computer,
#       commits only the product folder, and leaves the hand-off files and a git bundle in the output folder.
#   github-round.sh tester <tools folder> <worker copy> <worker output folder> <output folder>
#       runs the senior tester on the worker's finished round: it may only add tests in its own folder and write
#       FINDINGS.md. Leaves one commit (work plus tests) on top of the round's start, like the worker's, in the output folder.
#       With TESTER_CHECKS=yes it may also type wf-check to run the checks on the work plus its tests (scripts/worker-checks.sh).
#   github-round.sh next <worker copy> <artifacts folder>
#       after a round with AUTO=yes: decides whether GitHub starts another attempt by itself (failed checks or tester
#       tests: up to ESCALATE_AFTER attempts (2 from 18 Dec 2026; 3 in older rounds), plus one by the stronger model only
#       if the round has ESCALATE; a worker that stopped or never reported: restarted up to 3 times). Prints "continued"
#       after pushing and dispatching the next start, or "final" when the result should be published.
#   github-round.sh checks-kind <repository> <start commit> <commit to check> <tester job result>
#       which checks the checks job runs: quick after a fresh tester pass that changed only test files, else full.
#   github-round.sh job <worker copy> <name>
#       prints one value from the round's job.env (P, T, ROUND, PRODUCT, MODEL, VARIANT, TIMEOUT, TESTER, TESTER_DIR, CHECKS, TESTER_CHECKS).
set -uo pipefail
die() { echo "ERROR: $*" >&2; exit 1; }

job_value() { # worker copy, name
  local v; v="$(sed -n "s/^$2=//p" "$1/.handoff/job.env" | head -n 1 | tr -d '\r')"
  case "$2" in
    P|T) [[ "$v" =~ ^[a-z0-9][a-z0-9-]{0,40}$ ]] ;;
    ROUND) [[ "$v" =~ ^[0-9]+$ ]] ;;
    PRODUCT) [[ "$v" =~ ^projects/[a-z0-9][a-z0-9-]{0,40}/product$ ]] ;;
    TESTER_DIR) [[ "$v" =~ ^[A-Za-z0-9._/-]*$ && "$v" != *..* && "$v" != /* ]] ;;
    ATTEMPT|RESTARTS|GATE_RESTARTS) [[ "$v" =~ ^[0-9]*$ ]] ;;
    BASE) [[ "$v" =~ ^[0-9a-f]*$ ]] ;;
    *) [[ "$v" =~ ^[A-Za-z0-9._/:-]*$ ]] ;;
  esac || die "Bad $2 in job.env: '$v'"
  printf '%s\n' "$v"
}

# The senior tester reads the finished work and writes tests that try to break it. It runs no command, except wf-check
# when TESTER_CHECKS=yes (the owner's rule, 15 December 2026): the checks then run as the user "wfcheck", without its key.
# Either way the checks job runs its tests again at the end, and the review goes by that result.
run_tester() { # tools folder, worker copy, worker output folder, output folder
  local tools="$1" wt="$2" win="$3" out="$4" before work code P T ROUND PRODUCT MODEL VARIANT TVARIANT TIMEOUT TESTER TDIR TCHECKS TMODE f new tree idx kept=0 cfgname=opencode.json
  mkdir -p "$out"; cd "$wt" || exit 1
  git reset -q --soft HEAD~1 && git rm -r -q --cached .handoff || die "Unexpected start commit."
  before="$(git rev-parse HEAD)"; work="$(cat "$win/WORK")"
  [ ! -f "$win/work.bundle" ] || git fetch -q "$win/work.bundle" "$work"
  git checkout -q --detach "$work" || die "Cannot find the worker's commit."
  P="$(job_value "$wt" P)" && T="$(job_value "$wt" T)" && ROUND="$(job_value "$wt" ROUND)" &&
    PRODUCT="$(job_value "$wt" PRODUCT)" && VARIANT="$(job_value "$wt" VARIANT)" && TIMEOUT="$(job_value "$wt" TIMEOUT)" &&
    TESTER="$(job_value "$wt" TESTER)" && TDIR="$(job_value "$wt" TESTER_DIR)" && TCHECKS="$(job_value "$wt" TESTER_CHECKS)" &&
    TMODE="$(job_value "$wt" TESTER_MODE)" && TVARIANT="$(job_value "$wt" TESTER_VARIANT)" ||
    die "The round's job.env is not valid."
  TDIR="$PRODUCT/${TDIR:-tests/unit/senior}/$T"
  # A fix attempt of the automatic loop (it has a hand-off note): the tester checks the fixes with its existing tests
  # and adds tests only for what the fix changed (the owner's rule, 17 December 2026).
  local FIXMODE="" ATT; ATT="$(job_value "$wt" ATTEMPT 2>/dev/null)"
  [ "$TMODE" = report ] || [ "${ATT:-1}" -le 1 ] || [ ! -s .handoff/FIX-NOTE.md ] || FIXMODE=1
  # The fresh pass (PHASE=fresh): one broad look at the whole task, aimed at what no test covers yet.
  local FRESH=""; [ "$TMODE" = report ] || [ "$(job_value "$wt" PHASE 2>/dev/null)" != fresh ] || { FRESH=1; FIXMODE=""; }
  # Whatever happens below, the checks still run on the worker's own commit.
  echo "$work" > "$out/WORK"; [ ! -f "$win/work.bundle" ] || cp "$win/work.bundle" "$out/work.bundle"
  note() { echo "$*" >> "$out/TESTER.log"; }
  [ -z "${DEEPSEEK_API_KEY:-}" ] || export DEEPSEEK_API_KEY="$(printf '%s' "$DEEPSEEK_API_KEY" | tr -d '[:space:]"'"'"'')"
  local tkey="${OPENCODE_API_KEY:-}"; [[ "$TESTER" != deepseek/* ]] || tkey="${DEEPSEEK_API_KEY:-}"
  [ -n "$tkey" ] && command -v opencode >/dev/null || { note "The tester could not start (no key or no OpenCode)."; exit 0; }
  # A report-only tester (academy lessons) never runs the checks and keeps no files: it writes FINDINGS.md only.
  # It may read web pages to check facts (the owner's rule, 15 December 2026); it still runs no command and keeps no files.
  [ "$TMODE" != report ] || { TCHECKS=no; cfgname=opencode-research.json; }
  if [ "$TCHECKS" = yes ]; then
    if bash "$tools/scripts/worker-checks.sh" setup "$tools" "$wt" "$PRODUCT" "$ROUND" >> "$out/TESTER.log" 2>&1; then cfgname=opencode-checks.json
    else note "wf-check could not be set up, so the tester cannot run the checks this round."; fi
  fi
  {
    if [ "$TMODE" = report ]; then cat "$tools/templates/LESSON-TESTER-RULES.md"
    elif [ -n "$FIXMODE" ] && [ -f "$tools/templates/TESTER-FIX-RULES.md" ]; then cat "$tools/templates/TESTER-FIX-RULES.md"
    else cat "$tools/templates/TESTER-RULES.md"; fi
    if [ "$TMODE" = report ]; then
      echo; echo "# IN THIS RUN YOU CANNOT RUN ANY COMMAND"
      echo "Not git, not npm, not a test. Trying one ends your run and your work is lost. Read files and write FINDINGS.md only."
      echo "You may read web pages to check facts, as \"Checking facts online\" in your rules above says."
      if grep -q '^# THE TESTER SENT YOUR EARLIER WORK BACK' .handoff/PROMPT.md 2>/dev/null; then
        echo; echo "# THIS IS A FIX ROUND (the owner's rule, 17 December 2026)"
        echo "You, or another tester, already read this work. The writer was asked to fix the problems listed under \"THE TESTER SENT YOUR EARLIER WORK BACK\" in its instructions below. Check those problems first, one by one, by their numbers (P1, P2, ...), in the files changed in this round. Read other parts only where a fix touches them; do not test the whole task again or repeat fact checks that passed before. In FINDINGS.md, say for every earlier problem whether it is fixed, then list only new problems the fixes caused."
      fi
    elif [ "$cfgname" = opencode-checks.json ] && [ -n "$FIXMODE" ]; then
      echo; echo "# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check (quick check)"
      echo "First write the test files to run, one per line, relative to the product folder, in $wt/.handoff/QUICK-TESTS.txt (for example ${TDIR#"$PRODUCT"/}/example.test.ts). Then type exactly: wf-check"
      echo "It copies the product folder as it is now and runs the typecheck, the lint and only the tests in that file. Nothing else: not git, not npm, not a test on its own, no options after wf-check. Trying another command ends your run and your work is lost."
      echo "If it says \"Still running\", type wf-check again. Follow \"Running the checks\" in your rules above."
    elif [ "$cfgname" = opencode-checks.json ]; then
      echo; echo "# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check"
      echo "Type exactly: wf-check"
      echo "It copies the product folder as it is now (the worker's work plus your tests) and runs the same checks as GitHub's final check: install, typecheck, lint, test (your tests included) and build. Nothing else: not git, not npm, not a test on its own. Trying another command ends your run and your work is lost."
      echo "If it says \"Still running\", type wf-check again to wait for the result."
      echo "Follow \"Running the checks\" in your rules above: fix your own broken tests, keep the tests that show real problems, and put the real results in FINDINGS.md."
    else
      echo; echo "# IN THIS RUN YOU CANNOT RUN ANY COMMAND"
      echo "Not git, not npm, not a test. Trying one ends your run and your work is lost. Read and write files only."
      echo "Follow \"When you cannot run the checks\" in your rules above."
    fi
    if [ "$TMODE" != report ]; then
      echo; echo "Your tester folder (the only place for your tests): $TDIR"
      echo "Its full path: $wt/$TDIR"
      if [ -n "$FIXMODE" ]; then
        echo; echo "Your tests from the earlier attempt (reuse them):"
        git ls-files -- "$TDIR" | sed 's/^/- /'
      fi
      if [ -n "$FRESH" ]; then
        echo; echo "# THIS IS THE FRESH PASS (the owner's rule, 17 December 2026)"
        echo "The task's work now passes every check, after one or more fix attempts that tested only their fixes. Before the review, look at the whole task once more with fresh eyes. Aim at what no test covers yet: brief items, pages, screens and views (for example a print view), API routes, error and offline paths, the other language, permissions and other users' data. Read the brief's \"Done when\" and \"Approach\" items one by one and, for each, find the test that proves it; where there is none, write one."
        echo "Your earlier tests are already in your folder (below). Keep them and do not duplicate them. Put the new tests in new files whose names start with fresh- (for example fresh-print.test.ts). Then follow \"Running the checks\" in your rules (the full wf-check). In FINDINGS.md, list under \"Tests written\" which brief items your new tests cover."
        echo; echo "Your tests so far:"; git ls-files -- "$TDIR" | sed 's/^/- /'
      fi
    fi
    echo "Save your report at exactly: $wt/.handoff/FINDINGS.md"
    [ "$TMODE" != report ] || echo "Save your draft edits at exactly: $wt/.handoff/SUGGESTED-CHANGES.md"
    echo "Task: $P/$T, round $ROUND."
    echo "Any later line that asks for REPORT.md, LOGBOOK.md or MISTAKES-CHECK.md is not for you: write FINDINGS.md instead."
    if [ "$TMODE" = report ]; then
      if [ -f "projects/$P/TESTER-SOURCES.md" ]; then
        echo; echo "---"; cat "projects/$P/TESTER-SOURCES.md"
        echo; echo "## Which of these addresses answered just now (checked on this machine)"
        bash "$tools/scripts/check-sources.sh" "projects/$P/TESTER-SOURCES.md" 2>/dev/null
        echo "Use the ones marked OK. If one is marked NOT REACHABLE, try the site's main page, or another source, and say so."
      fi
    elif [ -z "$FIXMODE" ]; then
      [ ! -f "projects/$P/TESTER-EDGE-CASES.md" ] || { echo; echo "---"; cat "projects/$P/TESTER-EDGE-CASES.md"; }
    fi
    if [ "$TMODE" != report ] && [ -s "projects/$P/MISTAKES-TO-AVOID.md" ] && ! grep -q '^# MISTAKES EARLIER TASKS MADE' .handoff/PROMPT.md; then
      echo; echo "---"; echo "# MISTAKES EARLIER TASKS MADE (test for each one that fits this task)"; echo; sed '1,/^$/d' "projects/$P/MISTAKES-TO-AVOID.md"
    fi
    echo; echo "---"; echo "# FILES THE WORKER CHANGED IN THIS $([ -n "$FIXMODE" ] && echo "FIX ATTEMPT (read only these)" || echo ROUND)"
    if [ -s .handoff/CHANGED.txt ]; then cat .handoff/CHANGED.txt; else git diff --name-only "$before" "$work" -- "$PRODUCT"; fi
    echo; echo "---"; echo "# THE WORKER'S REPORT"
    cat "$win/REPORT.md" 2>/dev/null
    echo; echo "---"; echo "# WHAT THE WORKER WAS ASKED TO DO (its brief, earlier reviews and the plan)"
    echo "These are the worker's instructions, for your understanding only. Your own rules are the ones above."
    cat .handoff/PROMPT.md
  } > "$out/TESTER-PROMPT.md"
  rm -rf .handoff; mkdir -p .handoff; cp "$out/TESTER-PROMPT.md" .handoff/PROMPT.md
  export GIT_AUTHOR_NAME="Agent Workflow" GIT_AUTHOR_EMAIL="agent-workflow@localhost"
  export GIT_COMMITTER_NAME="Agent Workflow" GIT_COMMITTER_EMAIL="agent-workflow@localhost"
  note "Senior tester: opencode  Model: $TESTER  Started on GitHub: $(date -u '+%Y-%m-%d %H:%M') UTC"
  # The tester's own effort level (TESTER_VARIANT, e.g. max for DeepSeek); older uploads have none: the worker's.
  ( export OPENCODE_MODEL="$TESTER" OPENCODE_VARIANT="${TVARIANT:-$VARIANT}" WORKER_TIMEOUT="$TIMEOUT" WF_OPENCODE_CONFIG="$cfgname" &&
    WF_ROOT="$tools" WF_RUN="$P-$T-round-$ROUND-tester" bash "$tools/scripts/workers/opencode.sh" ) >> "$out/TESTER.log" 2>&1 < /dev/null
  code=$?
  note "Finished on GitHub: $(date -u '+%Y-%m-%d %H:%M') UTC  Exit code: $code"
  [ "$cfgname" != opencode-checks.json ] || bash "$tools/scripts/worker-checks.sh" finish 2>&1 | sed 's/The worker ran/The tester ran/;s/The worker did not/The tester did not/' >> "$out/TESTER.log"
  [ -s .handoff/FINDINGS.md ] && cp .handoff/FINDINGS.md "$out/FINDINGS.md"
  [ -s .handoff/SUGGESTED-CHANGES.md ] && cp .handoff/SUGGESTED-CHANGES.md "$out/SUGGESTED-CHANGES.md"
  # Only test files in the tester's own folder are kept; any other change is thrown away (all of them in report mode).
  while IFS= read -r f; do
    if [ "$TMODE" != report ] && [[ "$f" == "$TDIR"/* && "$f" != *..* ]]; then kept=$((kept + 1)); else note "Thrown away (outside the tester folder): $f"; fi
  done < <(git -c core.quotePath=false status --porcelain -uall | cut -c4-)
  if [ "$kept" -gt 0 ]; then
    idx="$RUNNER_TEMP/tester-index"; rm -f "$idx"
    GIT_INDEX_FILE="$idx" git read-tree "$work" && GIT_INDEX_FILE="$idx" git add -A -- "$TDIR" &&
      tree="$(GIT_INDEX_FILE="$idx" git write-tree)" &&
      new="$(GIT_AUTHOR_NAME="opencode worker" GIT_AUTHOR_EMAIL="opencode@agent-workflow.local" git commit-tree "$tree" -p "$before" -m "[$P/$T] round $ROUND: work by opencode, tests by the senior tester")" &&
      git branch -f tester-result "$new" && git bundle create -q "$out/work.bundle" "$before..tester-result" &&
      echo "$new" > "$out/WORK" && note "Kept $kept test file(s) in $TDIR." || note "Could not record the tester's files."
  elif [ "$TMODE" = report ]; then note "Report-only tester: no files kept, FINDINGS.md only."
  else note "The tester wrote no test files."; fi
  exit 0
}

# The short hand-off note for a fix attempt (the owner's rule, 17 December 2026): what the task is for, what the
# earlier attempt changed, each problem with where it is and its exact error, and how to work: fix only those,
# test only the fixes (quick wf-check), and leave the full checks to GitHub's final run. Printed to stdout.
fix_note() { # project, task, round base, earlier work, artifacts folder, this attempt, CHECKS, earlier prompt
  local p="$1" t="$2" base="$3" work="$4" in="$5" att="$6" checks="$7" old="$8" product goal n
  product="projects/$p/product"
  echo "Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task."
  echo; echo "## Hand-off note for attempt $att"
  echo; echo "### What the task is for"
  goal="$(awk '/^# YOUR TASK$/{t=1} t&&/^## Goal/{g=1;next} g&&/^#/{exit} g' "$old" | sed '/^$/d' | head -n 8)"
  echo "${goal:-See the Goal part of your brief below.}"
  echo "Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them."
  echo; echo "### What the earlier attempts changed (files)"
  git diff --name-only "$base" "$work" -- "$product" 2>/dev/null | head -n 40 | sed 's/^/- /'
  echo; echo "### Problems to fix: where each one is, and its exact error"
  n="$(grep -cE '^F[0-9]+\. ' "$in/checks/PRECHECK.md" 2>/dev/null)"
  if [ "${n:-0}" -gt 0 ]; then
    echo "From the automatic checks (F = failure):"; grep -E '^F[0-9]+\. ' "$in/checks/PRECHECK.md"
  elif [ -f "$in/checks/PRECHECK.md" ]; then
    echo "From the automatic checks (their failures could not be split into lines; the end of each failed check's output):"
    sed -n '/^- `npm run [a-z]*`: FAILED/,/^````$/p' "$in/checks/PRECHECK.md" | head -n 80
  else echo "The automatic checks did not finish."
  fi
  if [ -f "$in/tester/FINDINGS.md" ]; then
    echo; echo "From the senior tester (T = tester finding; its tests are in its folder):"
    awk '/^## (Problems found|New problems caused by the fix)/{t=1;next} t&&/^## /{t=0} t&&/^\| *[0-9]+ *\|/' "$in/tester/FINDINGS.md" |
      sed -E 's/^\| *([0-9]+) *\|/T\1. |/' | head -n 40
    grep -E '^\| *(F|T)[0-9]+.*\| *(no|partly) *\|' "$in/tester/FINDINGS.md" | head -n 40 | sed 's/^/still open: /'
  fi
  echo; echo "Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md."
  echo; echo "### How to work in this attempt"
  echo "1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is."
  echo "2. Read only the files the problems point to, and what they call."
  echo "   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed."
  if [ "$checks" = yes ]; then
    echo "3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before."
    echo "   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests."
    echo "   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says \"Still running\"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md."
  else
    echo "3. You cannot run the checks in this run. Check each fix by reading the failing test and the code it calls, and the browser tests (tests/e2e) of every page you changed. GitHub runs every check at the end of this attempt."
  fi
  echo "4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed."
  echo "5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt."
  if [ -s .handoff/MISTAKES-LIST.md ] || git cat-file -e HEAD:.handoff/MISTAKES-LIST.md 2>/dev/null; then
    echo "6. Your MISTAKES-CHECK.md from the earlier attempt is in .handoff/. Check every fix against the whole mistakes list, update the rows your fixes touch (new proof, new file names), and keep one row for every item: the gate checks it again before the tester."
  fi
}

# The automatic loop (the owner's rule, 15 December 2026): no Claude between attempts. Runs in the publish job, in a
# checkout of this attempt's start commit, with the artifacts of the worker, tester and checks jobs in $2.
run_next() { # worker copy, artifacts folder
  local wt="$1" in="$2" auto att rs base round p t work parent mode="" why="" plan new tree idx blob f branch hist esc="" escv="" phase
  cd "$wt" || exit 1
  auto="$(job_value "$wt" AUTO 2>/dev/null)"; [ "$auto" = yes ] || { echo final; return; }
  # PHASE (the owner's rule, 17 December 2026): "fresh" = the senior tester's one fresh, broad pass over the whole task
  # after a fix attempt passed (no worker run); "afterfresh" = the one quick fix attempt after a fresh pass found gaps.
  phase="$(job_value "$wt" PHASE 2>/dev/null)"
  [ "$(job_value "$wt" WORKER 2>/dev/null)" != done ] || [ "$phase" = fresh ] || { echo final; return; }
  p="$(job_value "$wt" P)" && t="$(job_value "$wt" T)" && round="$(job_value "$wt" ROUND)" || { echo final; return; }
  att="$(job_value "$wt" ATTEMPT)"; att="${att:-1}"; rs="$(job_value "$wt" RESTARTS)"; rs="${rs:-0}"
  local grs; grs="$(job_value "$wt" GATE_RESTARTS 2>/dev/null)"; grs="${grs:-0}"
  base="$(job_value "$wt" BASE)"; [ -n "$base" ] || base="$(git rev-parse HEAD~1)"
  # Which commit holds this attempt's work: the tester's (work plus its tests), else the worker's, else none.
  work=""
  for f in "$in/tester" "$in/worker"; do
    [ -s "$f/WORK" ] || continue
    work="$(cat "$f/WORK")"; [ ! -f "$f/work.bundle" ] || git fetch -q "$f/work.bundle" "$work" 2>/dev/null; break
  done
  if [ "$phase" != fresh ] && [ "$(cat "$in/worker/FINISHED" 2>/dev/null)" != true ]; then
    if [ -s "$in/worker/GATE.md" ]; then
      # A gate restart has its own count (at most 2 a round), so it never uses up the restarts after a stopped run.
      [ "$grs" -lt 2 ] || { echo final; return; }
      mode=restart; grs=$((grs + 1)); why="MISTAKES-CHECK.md did not pass the mistakes gate"
    else
      [ "$rs" -lt 3 ] || { echo final; return; }
      mode=restart; rs=$((rs + 1)); why="The run stopped or did not report back"
    fi
    parent="${work:-$(git rev-parse HEAD~1)}"
  else
    local failed=""
    [ -f "$in/checks/PRECHECK.md" ] || failed=1
    grep -qs '^RESULT: FAILED' "$in/checks/PRECHECK.md" && failed=1
    grep -qs '^TESTER-VERDICT: *FAIL' "$in/tester/FINDINGS.md" && failed=1
    if [ -z "$failed" ]; then
      # A fix attempt passed: before the review, the tester looks at the whole task once more, with new tests aimed at
      # what no test covers yet (the fresh pass). Not after a first attempt that passed (its tester just did a full pass),
      # not twice, and only for a task whose tester writes tests.
      [ -z "$phase" ] && [ "$att" -ge 2 ] && [ -n "$(job_value "$wt" TESTER 2>/dev/null)" ] &&
        [ "$(job_value "$wt" TESTER_MODE 2>/dev/null)" != report ] || { echo final; return; }
      mode=fresh; parent="$work"; why="Attempt $att passed its checks"
    elif [ "$phase" = afterfresh ]; then echo final; return
    elif [ "$phase" = fresh ]; then
      # The fresh pass found gaps: one more quick fix attempt by the worker, then the review whatever its result.
      mode=attempt; att=$((att + 1)); parent="$work"; why="The fresh tester pass found gaps"
    fi
  fi
  if [ -z "$mode" ]; then
    # ESCALATE_AFTER failed attempts by the worker model (3 before 18 December 2026, then 2: the owner's rule). After
    # them, one more attempt by a stronger model if the round has ESCALATE (off from 18 Dec 06:08 UTC: the owner's
    # "only two deep seek flash rounds and move to review"), tested and checked again; otherwise the review.
    # A round with no ESCALATE_AFTER (started before 18 December 2026) keeps 3.
    local after; after="$(job_value "$wt" ESCALATE_AFTER 2>/dev/null)"
    esc="$(job_value "$wt" ESCALATE 2>/dev/null)"
    [[ "$after" =~ ^[1-3]$ ]] || after=3
    if [ "$att" -ge "$after" ]; then
      [ "$att" -eq "$after" ] && [ -n "$esc" ] || { echo final; return; }
      escv="$(job_value "$wt" ESCALATE_VARIANT 2>/dev/null)"
    else esc=""; fi
    mode=attempt; att=$((att + 1)); parent="$work"; why="The automatic checks or the tester's tests failed"
  fi
  git cat-file -e "$parent^{commit}" 2>/dev/null || { echo final; return; }
  local tmp; tmp="$(mktemp -d)"
  # History of the attempts, for the final RUN.log.
  { git show HEAD:.handoff/HISTORY.md 2>/dev/null
    echo "## Round $round, attempt $([ "$mode" = attempt ] && echo $((att - 1)) || echo "$att")$([ "$phase" != fresh ] || echo ", fresh tester pass") (restarts before it: $([ "$mode" = restart ] && echo $((rs - 1)) || echo "$rs")): $why. Next: $mode."
    cat "$in/worker/RUN.log" 2>/dev/null; [ ! -f "$in/tester/TESTER.log" ] || { echo "--- senior tester ---"; cat "$in/tester/TESTER.log"; }
    grep -E '^RESULT|^- ' "$in/checks/PRECHECK.md" 2>/dev/null; echo; } > "$tmp/HISTORY.md"
  # The next prompt: the round's prompt with this loop's own section (between the markers) replaced, placed before the plan.
  git show HEAD:.handoff/PROMPT.md > "$tmp/old.md"
  awk '/^<!-- auto:begin -->$/{skip=1} !skip{print} /^<!-- auto:end -->$/{skip=0}' "$tmp/old.md" > "$tmp/clean.md"
  {
    echo "<!-- auto:begin -->"; echo "---"
    if [ "$mode" = restart ] && [ -s "$in/worker/GATE.md" ]; then
      echo "# YOUR MISTAKES-CHECK.md DID NOT PASS THE GATE"
      echo "Your work, REPORT.md, LOGBOOK.md and MISTAKES-CHECK.md are kept as they were (the files in .handoff/). Do not start over and do not change the work, except where checking an item shows a real mistake: then fix it and add the file to LOGBOOK.md. Fix every problem below in .handoff/MISTAKES-CHECK.md, following the rules at the end of this prompt, and keep one row for every item:"
      echo; sed -n '/^- /p' "$in/worker/GATE.md" | head -n 80
      echo "# END OF THE GATE PROBLEMS"
    elif [ "$mode" = restart ]; then
      echo "# AN EARLIER RUN OF THIS ROUND STOPPED BEFORE IT FINISHED"
      echo "Its files are already in the product folder. Do not start over: check them against the brief, finish what is missing, then write both hand-off files."
    fi
    if [ "$mode" = attempt ] || grep -q '^# YOUR EARLIER ATTEMPT FAILED' "$tmp/old.md"; then
      local src="$in"; [ "$mode" = attempt ] || src=""
      if [ -n "$src" ]; then
        echo "# YOUR EARLIER ATTEMPT FAILED THE AUTOMATIC CHECKS (attempt $((att - 1)))"
        [ -z "$esc" ] || echo "$((att - 1)) attempts by another model failed. You are a stronger model and get one attempt, the last before the review: read the failures carefully and fix their causes."
        fix_note "$p" "$t" "$base" "$parent" "$in" "$att" "$(job_value "$wt" CHECKS 2>/dev/null)" "$tmp/old.md" | tee "$tmp/FIX-NOTE.md"
      else
        sed -n '/^<!-- auto:begin -->$/,/^<!-- auto:end -->$/p' "$tmp/old.md" | sed '1,2d;$d' | sed '/^# AN EARLIER RUN OF THIS ROUND STOPPED/,+1d' |
          sed '/^# YOUR MISTAKES-CHECK.md DID NOT PASS THE GATE$/,/^# END OF THE GATE PROBLEMS$/d'
      fi
    fi
    echo "<!-- auto:end -->"
  } > "$tmp/section.md"
  plan="$(grep -n '^# PROJECT PLAN' "$tmp/clean.md" | head -n 1 | cut -d: -f1)"
  if [ -n "$plan" ] && [ "$plan" -gt 2 ]; then
    { head -n $((plan - 2)) "$tmp/clean.md"; cat "$tmp/section.md"; tail -n +$((plan - 1)) "$tmp/clean.md"; } > "$tmp/PROMPT.md"
  else { cat "$tmp/clean.md"; cat "$tmp/section.md"; } > "$tmp/PROMPT.md"; fi
  if [ -n "$esc" ]; then
    git show HEAD:.handoff/job.env | grep -vE '^(ATTEMPT|RESTARTS|GATE_RESTARTS|BASE|MODEL|VARIANT|ESCALATE|ESCALATE_VARIANT|WORKER|PHASE)=' > "$tmp/job.env"
    { echo "MODEL=$esc"; echo "VARIANT=$escv"; echo "ESCALATED=yes"; } >> "$tmp/job.env"
  else git show HEAD:.handoff/job.env | grep -vE '^(ATTEMPT|RESTARTS|GATE_RESTARTS|BASE|WORKER|PHASE)=' > "$tmp/job.env"; fi
  { echo "ATTEMPT=$att"; echo "RESTARTS=$rs"; echo "GATE_RESTARTS=$grs"; echo "BASE=$base"
    case "$mode" in
      fresh) echo "WORKER=done"; echo "PHASE=fresh" ;;
      attempt) [ "$phase" != fresh ] || echo "PHASE=afterfresh" ;;
      restart) [ -z "$phase" ] || echo "PHASE=$phase" ;;
    esac; } >> "$tmp/job.env"
  # The fresh pass: no worker runs, so the passing attempt's report and log book go with it, and the tester gets the
  # list of every file the task changed (it reads the whole task again).
  if [ "$mode" = fresh ]; then
    for f in REPORT.md LOGBOOK.md; do cp "$in/worker/$f" "$tmp/$f" 2>/dev/null || git show "HEAD:.handoff/$f" > "$tmp/$f" 2>/dev/null || echo "(not kept)" > "$tmp/$f"; done
    cp "$in/worker/MISTAKES-CHECK.md" "$tmp/" 2>/dev/null || git show HEAD:.handoff/MISTAKES-CHECK.md > "$tmp/MISTAKES-CHECK.md" 2>/dev/null || rm -f "$tmp/MISTAKES-CHECK.md"
    { echo "Changed by this task (all attempts; the fresh pass looks at all of it):"; git diff --name-only "$base" "$parent" -- "projects/$p/product"; } > "$tmp/CHANGED.txt"
  fi
  idx="$tmp/index"
  GIT_INDEX_FILE="$idx" git read-tree "$parent" || { echo final; return; }
  # The workflow and its scripts come from this start commit, never from the worker's copy.
  for f in .github scripts templates; do
    GIT_INDEX_FILE="$idx" git rm -r -q --cached --ignore-unmatch -- "$f" && GIT_INDEX_FILE="$idx" git read-tree --prefix="$f/" "HEAD:$f"
  done
  # The hand-off note and the full output it was made from (a restart keeps the ones of its attempt).
  if [ "$mode" = fresh ]; then :
  elif [ "$mode" = attempt ]; then
    cp "$in/checks/PRECHECK.md" "$tmp/LAST-CHECKS.md" 2>/dev/null || echo "(The checks did not finish.)" > "$tmp/LAST-CHECKS.md"
    [ ! -f "$in/tester/FINDINGS.md" ] || cp "$in/tester/FINDINGS.md" "$tmp/LAST-FINDINGS.md"
  else
    for f in FIX-NOTE.md LAST-CHECKS.md LAST-FINDINGS.md; do git show "HEAD:.handoff/$f" > "$tmp/$f" 2>/dev/null || rm -f "$tmp/$f"; done
  fi
  # The mistakes list goes with every attempt; the worker's MISTAKES-CHECK.md goes with a fix attempt (to update) and
  # with a gate restart, which also keeps its REPORT.md and LOGBOOK.md (only MISTAKES-CHECK.md needs work).
  git show HEAD:.handoff/MISTAKES-LIST.md > "$tmp/MISTAKES-LIST.md" 2>/dev/null || rm -f "$tmp/MISTAKES-LIST.md"
  if [ "$mode" = attempt ] || [ "$mode" = restart ]; then
    cp "$in/worker/MISTAKES-CHECK.md" "$tmp/" 2>/dev/null || git show HEAD:.handoff/MISTAKES-CHECK.md > "$tmp/MISTAKES-CHECK.md" 2>/dev/null || rm -f "$tmp/MISTAKES-CHECK.md"
    [ "$mode" = restart ] && [ -s "$in/worker/GATE.md" ] && for f in REPORT.md LOGBOOK.md; do cp "$in/worker/$f" "$tmp/" 2>/dev/null || true; done
  fi
  for f in PROMPT.md job.env HISTORY.md FIX-NOTE.md LAST-CHECKS.md LAST-FINDINGS.md REPORT.md LOGBOOK.md CHANGED.txt MISTAKES-LIST.md MISTAKES-CHECK.md; do
    [ -f "$tmp/$f" ] || continue
    blob="$(git hash-object -w "$tmp/$f")" && GIT_INDEX_FILE="$idx" git update-index --add --cacheinfo "100644,$blob,.handoff/$f"
  done
  tree="$(GIT_INDEX_FILE="$idx" git write-tree)" &&
    new="$(git -c user.name="Agent Workflow" -c user.email="agent-workflow@localhost" commit-tree "$tree" -p "$parent" -m "[$p/$t] round $round, attempt $att: start on GitHub ($mode)")" ||
    { echo final; return; }
  branch="cloud/$p/$t/r$round-a$att$([ "$mode" != fresh ] || echo f)/start"   # the fresh pass: r1-a2f
  git push -q --force origin "$new:refs/heads/$branch" >&2 || { echo final; return; }
  gh workflow run opencode-round.yml --ref "$branch" >&2 || { echo final; return; }
  echo "Started $branch ($mode)." >&2
  echo continued
}

# Which checks the checks job runs (the owner's rule, 20 December 2026). After a fresh tester pass whose changes are test
# files only (read from the diff, never from the tester's report), only the typecheck, the lint and the tests it added
# or changed: the work under them passed the full checks, browser tests included, in the attempt before. Anything else
# gets the full checks, as before. Prints lines for $GITHUB_OUTPUT: kind=quick|full, reason=, unit=, e2e= (unit and
# browser test files, relative to the product folder, separated by spaces).
checks_kind() { # repository, start commit (holds .handoff/job.env), commit to check, tester job result
  local repo="$1" start="$2" work="$3" tres="$4" tmp PRODUCT T TDIR base st f rel unit=() e2e=() helper="" ok='^[A-Za-z0-9._@+/-]+$'
  full() { echo "kind=full"; echo "reason=$*"; echo "unit="; echo "e2e="; }
  tmp="$(mktemp -d)"; mkdir -p "$tmp/.handoff"
  git -C "$repo" show "$start:.handoff/job.env" > "$tmp/.handoff/job.env" 2>/dev/null || { rm -rf "$tmp"; full "no job.env"; return; }
  [ "$(job_value "$tmp" PHASE 2>/dev/null)" = fresh ] || { rm -rf "$tmp"; full "not a fresh tester pass"; return; }
  PRODUCT="$(job_value "$tmp" PRODUCT 2>/dev/null)" && T="$(job_value "$tmp" T 2>/dev/null)" && TDIR="$(job_value "$tmp" TESTER_DIR 2>/dev/null)" ||
    { rm -rf "$tmp"; full "job.env is not valid"; return; }
  rm -rf "$tmp"
  [ "$tres" = success ] || { full "the fresh tester pass did not finish (job result: ${tres:-none})"; return; }
  TDIR="$PRODUCT/${TDIR:-tests/unit/senior}/$T"
  base="$(git -C "$repo" rev-parse -q --verify "$start^" 2>/dev/null)" && git -C "$repo" cat-file -e "$work^{commit}" 2>/dev/null ||
    { full "the commits to compare are missing"; return; }
  while IFS=$'\t' read -r st f; do
    [ -n "$f" ] || continue
    [[ "$f" =~ $ok && "$f" != *..* ]] || { full "unusual file name: $f"; return; }
    [ "$st" = A ] || [ "$st" = M ] || { full "a file was deleted or renamed: $f"; return; }
    [[ "$f" == "$PRODUCT"/* ]] || { full "changed outside the product: $f"; return; }
    rel="${f#"$PRODUCT"/}"
    if [[ "$rel" =~ \.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$ ]]; then
      if [[ "$rel" == tests/e2e/* || "$rel" =~ \.spec\.[a-z]+$ ]]; then e2e+=("$rel"); else unit+=("$rel"); fi
    elif [[ "$f" == "$TDIR"/* ]]; then helper=1   # a helper in the tester's own folder: all its tests run
    else full "not a test file: $f"; return; fi
  done < <(git -C "$repo" -c core.quotePath=false diff --no-renames --name-status "$base" "$work")
  [ -z "$helper" ] || unit=("${TDIR#"$PRODUCT"/}/")
  echo "kind=quick"; echo "reason=the fresh tester pass changed only test files (${#unit[@]} unit, ${#e2e[@]} browser)"
  echo "unit=${unit[*]}"; echo "e2e=${e2e[*]}"
}

case "${1:-}" in
  job) job_value "$2" "$3"; exit ;;
  checks-kind) checks_kind "${@:2}"; exit ;;
  worker) ;;
  tester) run_tester "${@:2}"; exit ;;
  next) run_next "${@:2}"; exit ;;
  *) sed -n '2,13p' "$0"; exit 1 ;;
esac

tools="$2"; wt="$3"; out="$4"
mkdir -p "$out"
cd "$wt" || exit 1
# The start commit is the worker's copy plus its hand-off files. Step back to the copy itself;
# the hand-off files stay on disk, untracked and ignored, as they are on the computer.
start_commit="$(git rev-parse HEAD)"   # holds the hand-off files the worker cannot change (the mistakes gate reads them)
git reset -q --soft HEAD~1 && git rm -r -q --cached .handoff || die "Unexpected start commit."
before="$(git rev-parse HEAD)"
# A round that cannot start still sends a result back, so the computer is not left waiting.
stop() { echo "FAILED ON GITHUB: $*" | tee -a "$out/RUN.log" >&2; echo 1 > "$out/EXIT"; echo false > "$out/FINISHED"; echo "$before" > "$out/WORK"; exit 0; }
P="$(job_value "$wt" P)" && T="$(job_value "$wt" T)" && ROUND="$(job_value "$wt" ROUND)" &&
  PRODUCT="$(job_value "$wt" PRODUCT)" && MODEL="$(job_value "$wt" MODEL)" &&
  VARIANT="$(job_value "$wt" VARIANT)" && TIMEOUT="$(job_value "$wt" TIMEOUT)" || stop "The round's job.env is not valid."
# WORKER=done (wf.sh test-github): the worker already ran on the owner's computer and its work is this commit.
# Nothing runs here; the tester and the checks jobs take it from here.
if [ "$(job_value "$wt" WORKER)" = done ]; then
  if [ "$(job_value "$wt" PHASE 2>/dev/null)" = fresh ]; then
    echo "Worker: none (fresh tester pass over the passing attempt's work): $(date -u '+%Y-%m-%d %H:%M') UTC" > "$out/RUN.log"
  else echo "Worker: ran on the computer. Sent to GitHub for the tester and the checks: $(date -u '+%Y-%m-%d %H:%M') UTC" > "$out/RUN.log"; fi
  for f in REPORT.md LOGBOOK.md MISTAKES-CHECK.md; do [ -s ".handoff/$f" ] && cp ".handoff/$f" "$out/$f"; done
  echo 0 > "$out/EXIT"; echo "$before" > "$out/WORK"
  if [ -s "$out/REPORT.md" ] && [ -s "$out/LOGBOOK.md" ]; then echo true; else echo false; fi > "$out/FINISHED"
  exit 0
fi
# A key pasted with spaces, a line break or quotes around it is refused by the API.
[ -z "${DEEPSEEK_API_KEY:-}" ] || export DEEPSEEK_API_KEY="$(printf '%s' "$DEEPSEEK_API_KEY" | tr -d '[:space:]"'"'"'')"
if [[ "$MODEL" == deepseek/* ]]; then
  [ -n "${DEEPSEEK_API_KEY:-}" ] || stop "The repository secret DEEPSEEK_API (DeepSeek's own API key) is missing. Add it under Settings > Secrets and variables > Actions."
else [ -n "${OPENCODE_API_KEY:-}" ] || stop "The repository secret OPENCODE_API_KEY is missing. Add it under Settings > Secrets and variables > Actions."; fi
command -v opencode >/dev/null || stop "OpenCode could not be installed on the GitHub machine."
export GIT_AUTHOR_NAME="Agent Workflow" GIT_AUTHOR_EMAIL="agent-workflow@localhost"
export GIT_COMMITTER_NAME="Agent Workflow" GIT_COMMITTER_EMAIL="agent-workflow@localhost"

echo "Worker: opencode  Model: $MODEL  Started on GitHub: $(date -u '+%Y-%m-%d %H:%M') UTC" > "$out/RUN.log"
# CHECKS=yes (set by the computer for models in GITHUB_WORKER_CHECKS): the worker may type wf-check to run the
# product's checks while it works. They run as another user, without the OpenCode key (scripts/worker-checks.sh).
CHECKS="$(job_value "$wt" CHECKS)" || stop "The round's job.env is not valid."
cfgname=opencode.json
if [ "$CHECKS" = yes ]; then
  # In a fix attempt, a full wf-check also runs the browser tests (the owner's rule, 17 December 2026).
  att="$(job_value "$wt" ATTEMPT 2>/dev/null)"
  if bash "$tools/scripts/worker-checks.sh" setup "$tools" "$wt" "$PRODUCT" "$ROUND" $([ "${att:-1}" -gt 1 ] && echo e2e) >> "$out/RUN.log" 2>&1; then cfgname=opencode-checks.json
  else
    echo "wf-check could not be set up, so the worker cannot run the checks this round." >> "$out/RUN.log"
    { echo; echo "---"; echo "# CHANGE: wf-check IS NOT AVAILABLE IN THIS RUN"
      echo "It could not be set up. Do not run it or any other command. List the checks under 'Checks not run' in REPORT.md."; } >> .handoff/PROMPT.md
  fi
fi
( export OPENCODE_MODEL="$MODEL" OPENCODE_VARIANT="$VARIANT" WORKER_TIMEOUT="$TIMEOUT" WF_OPENCODE_CONFIG="$cfgname" &&
  WF_ROOT="$tools" WF_RUN="$P-$T-round-$ROUND" bash "$tools/scripts/workers/opencode.sh" ) >> "$out/RUN.log" 2>&1 < /dev/null
code=$?
echo "Finished on GitHub: $(date -u '+%Y-%m-%d %H:%M') UTC  Exit code: $code" >> "$out/RUN.log"
[ "$cfgname" = opencode.json ] || bash "$tools/scripts/worker-checks.sh" finish >> "$out/RUN.log" 2>&1
echo "$code" > "$out/EXIT"
for f in REPORT.md LOGBOOK.md MISTAKES-CHECK.md; do [ -s ".handoff/$f" ] && cp ".handoff/$f" "$out/$f"; done
for f in "$tools"/.wt/logs/*.steps.jsonl; do [ -f "$f" ] && gzip -c "$f" > "$out/steps.jsonl.gz"; done

# Workers cannot delete files, so they list them in .handoff/DELETE.txt (same rule as wf.sh).
if [ -f .handoff/DELETE.txt ]; then
  while IFS= read -r f || [ -n "$f" ]; do
    f="${f%$'\r'}"; [ -n "$f" ] || continue
    if [[ "$f" == "$PRODUCT"/* && "$f" != *..* ]] && git ls-files --error-unmatch -- ":(literal)$f" >/dev/null 2>&1 && [ -f "$f" ]; then
      rm -f -- "$f" && echo "Removed at the worker's request: $f"
    else echo "Not removed (not a tracked product file): $f"; fi
  done < .handoff/DELETE.txt >> "$out/RUN.log" 2>&1
fi

# Only the product folder is kept, even after a failed run, so the computer can keep unfinished files.
git add -A -- "$PRODUCT" || stop "Could not record the changes."
leftovers="$(git status --porcelain | grep -vE '^[MADRCT]  ' || true)"
[ -z "$leftovers" ] || { echo "Discarded changes outside the product folder:"; echo "$leftovers"; } >> "$out/RUN.log"
git diff --cached --quiet || git commit -q --author="opencode worker <opencode@agent-workflow.local>" \
  -m "[$P/$T] round $ROUND: work by opencode" || stop "Could not commit the changes."
[ "$(git rev-parse HEAD)" = "$before" ] || git bundle create -q "$out/work.bundle" "$before..HEAD" || { git reset -q --soft "$before"; stop "Could not pack the work."; }
git rev-parse HEAD > "$out/WORK"
# The checks run only on a finished round.
if [ "$code" -eq 0 ] && [ -s "$out/REPORT.md" ] && [ -s "$out/LOGBOOK.md" ]; then echo true; else echo false; fi > "$out/FINISHED"
# The mistakes gate (the owner's rule, 18 December 2026): a round whose prompt listed the mistakes to avoid must answer
# every item in MISTAKES-CHECK.md. Missing, skipped or vague answers fail the round here, before the tester and the
# checks; the automatic loop restarts the worker with the gate's problems (run_next).
# The list and GATE_RESTARTS are read from this attempt's start commit, never from the worker's copy (it could edit them).
# The gate restarts the worker at most twice a round (GATE_RESTARTS, apart from the restarts after a stopped run); after
# that the round goes on to the tester and the checks with GATE.md, and the review judges MISTAKES-CHECK.md.
gatelist="$(mktemp)"
if [ "$(cat "$out/FINISHED")" = true ] && git show "$start_commit:.handoff/MISTAKES-LIST.md" > "$gatelist" 2>/dev/null && [ -s "$gatelist" ]; then
  gate="$(node "$tools/scripts/mistakes-gate.mjs" check "$gatelist" .handoff/MISTAKES-CHECK.md "$PRODUCT" 2>&1)"; gcode=$?
  grs="$(git show "$start_commit:.handoff/job.env" 2>/dev/null | sed -n 's/^GATE_RESTARTS=//p' | head -n 1 | tr -d '\r')"
  [[ "$grs" =~ ^[0-9]+$ ]] || grs=0
  # A crash of the gate itself (no "- " problem lines) counts as "could not run", not as a failed gate.
  [ "$gcode" -ne 1 ] || grep -q '^- ' <<< "$gate" || gcode=3
  if [ "$gcode" -eq 0 ]; then
    echo "Mistakes gate: passed. $gate" >> "$out/RUN.log"
  elif [ "$gcode" -ne 1 ]; then
    { echo "Mistakes gate: could not run (exit $gcode), so the round goes on; the review checks MISTAKES-CHECK.md."; echo "$gate" | head -n 5; } >> "$out/RUN.log"
  elif [ "$grs" -ge 2 ]; then
    { echo "# Mistakes gate: FAILED (again, after 2 gate restarts)"; echo; echo "The round went on to the tester and the checks. The review must judge MISTAKES-CHECK.md against these problems:"; echo; echo "$gate"; } > "$out/GATE.md"
    { echo "Mistakes gate: FAILED again after 2 gate restarts ($(grep -c '^- ' <<< "$gate") problem(s)). The tester and the checks run; the review judges it."; echo "$gate" | head -n 20; } >> "$out/RUN.log"
  else
    { echo "# Mistakes gate: FAILED"; echo; echo "MISTAKES-CHECK.md did not pass, so the tester and the checks did not run:"; echo; echo "$gate"; } > "$out/GATE.md"
    { echo "Mistakes gate: FAILED ($(grep -c '^- ' <<< "$gate") problem(s)). The tester and the checks do not run."; echo "$gate" | head -n 20; } >> "$out/RUN.log"
    echo false > "$out/FINISHED"
  fi
fi
rm -f "$gatelist"
exit 0
