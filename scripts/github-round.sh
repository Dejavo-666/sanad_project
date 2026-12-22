#!/usr/bin/env bash
# Runs on a GitHub machine, from .github/workflows/opencode-round.yml. Never run it on your own computer.
#   github-round.sh worker <tools folder> <worker copy> <output folder>
#       runs one OpenCode round in the worker copy, as "wf.sh work" does on the computer,
#       commits only the product folder, and leaves the hand-off files and a git bundle in the output folder.
#   github-round.sh tester <tools folder> <worker copy> <worker output folder> <output folder>
#       runs the senior tester on the worker's finished round: it may only add tests in its own folder and write
#       FINDINGS.md. Leaves one commit (work plus tests) on top of the round's start, like the worker's, in the output folder.
#       With TESTER_CHECKS=yes it may also type wf-check to run the checks on the work plus its tests (scripts/worker-checks.sh).
#       In the tester's fix step (PHASE=testerfix) it fixes the product's code instead; its earlier tests are locked.
#   github-round.sh next <worker copy> <artifacts folder>
#       after a round with AUTO=yes: decides whether GitHub starts another attempt by itself. A round with TESTER_FIX=yes
#       (the owner's rule, 20 December 2026): failed checks or tester tests after the one build go to the senior tester's
#       fix step, then to the review whatever its result. Older rounds: up to ESCALATE_AFTER worker attempts (2 from
#       18 Dec 2026; 3 before), plus one by the stronger model only if the round has ESCALATE. A worker that stopped or
#       never reported is restarted up to 3 times (twice when it ran into the time limit). Prints "continued" after pushing and dispatching the next start, or
#       "final" when the result should be published.
#       A builder's part of a split task (PART in job.env, scripts/split-build.sh): restarts as above; when it is done or
#       stopped for good, "continued" while another builder works or the joining builder starts, "stopped" when the round failed.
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
    ATTEMPT|RESTARTS|GATE_RESTARTS|PART|PARTS) [[ "$v" =~ ^[0-9]*$ ]] ;;
    BASE|GUARD_BASE) [[ "$v" =~ ^[0-9a-f]*$ ]] ;;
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
  # The tester's fix step (PHASE=testerfix, the owner's rule of 20 December 2026): the one build failed its checks, so
  # the tester fixes the product's code itself (no second worker attempt). Its earlier tests are locked: any change to
  # them is put back below, whatever the run did, so it cannot make a failure pass by bending its own test.
  local TFIX="" locked=""
  if [ "$TMODE" != report ] && [ "$(job_value "$wt" PHASE 2>/dev/null)" = testerfix ]; then
    TFIX=1; FIXMODE=""; locked="$(git ls-tree -r --name-only "$work" -- "$TDIR")"
    [ ! -s .handoff/LAST-FINDINGS.md ] || cp .handoff/LAST-FINDINGS.md "$out/FINDINGS-BEFORE-FIX.md"
  fi
  # A split task (scripts/split-build.sh): the round's changes start at its base, before the builders' parts.
  local since="$before" split=""
  if [ "$(job_value "$wt" JOIN 2>/dev/null)" = yes ]; then
    split=1; since="$(job_value "$wt" GUARD_BASE)"; git cat-file -e "$since^{commit}" 2>/dev/null || since="$before"
  fi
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
    # In the fix step a full wf-check also runs every browser test, as for any fix (the owner's rule, 17 December 2026).
    if bash "$tools/scripts/worker-checks.sh" setup "$tools" "$wt" "$PRODUCT" "$ROUND" $([ -z "$TFIX" ] || echo e2e) >> "$out/TESTER.log" 2>&1; then cfgname=opencode-checks.json
    else note "wf-check could not be set up, so the tester cannot run the checks this round."; fi
  fi
  {
    if [ "$TMODE" = report ]; then cat "$tools/templates/LESSON-TESTER-RULES.md"
    elif [ -n "$TFIX" ]; then cat "$tools/templates/TESTER-CODEFIX-RULES.md"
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
    elif [ "$cfgname" = opencode-checks.json ] && [ -n "$TFIX" ]; then
      echo; echo "# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check"
      echo "Quick check while you fix: write the test files to run, one per line, relative to the product folder, in $wt/.handoff/QUICK-TESTS.txt, then type exactly: wf-check. It runs the typecheck, the lint and only those tests."
      echo "Full check before you hand back: save $wt/.handoff/QUICK-TESTS.txt with nothing in it, then type wf-check. It runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes)."
      echo "If it says \"Still running\", type wf-check again. Nothing else: not git, not npm, not a test on its own, no options after wf-check. Trying another command ends your run and your work is lost."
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
      if [ -n "$TFIX" ]; then
        echo; echo "Your earlier tests (LOCKED: you may not change, skip, loosen or delete any of them; any change to them is put back automatically after your run):"
        printf '%s\n' "$locked" | sed '/^$/d; s/^/- /'
        echo "New tests you add go in new files in your tester folder (for example fix-1.test.ts). The worker's own tests you may correct only as your rules say."
        echo; echo "---"; cat .handoff/FIX-NOTE.md 2>/dev/null || echo "(The hand-off note is missing: read .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.)"
      fi
    fi
    echo "Save your report at exactly: $wt/.handoff/FINDINGS.md"
    [ "$TMODE" != report ] || echo "Save your draft edits at exactly: $wt/.handoff/SUGGESTED-CHANGES.md"
    echo "Task: $P/$T, round $ROUND."
    if [ -n "$split" ]; then
      echo; echo "---"; echo "# THIS TASK WAS BUILT IN PARTS: YOU TEST THE WHOLE TASK"
      echo "Several builders each did a part and a joining builder put them together. The files listed below are those of all of them. Each builder's report is in .handoff/ (PART-1-REPORT.md and so on). The worker's prompt at the end of this file is the joining builder's; the limits it names are not yours."
      echo; cat .handoff/PART-TESTER.md 2>/dev/null
    fi
    echo "Any later line that asks for REPORT.md, LOGBOOK.md or MISTAKES-CHECK.md is not for you: write FINDINGS.md instead."
    [ -z "$TFIX" ] || echo "The full output of the build's checks and your earlier findings: $wt/.handoff/LAST-CHECKS.md and $wt/.handoff/LAST-FINDINGS.md."
    if [ "$TMODE" = report ]; then
      if [ -f "projects/$P/TESTER-SOURCES.md" ]; then
        echo; echo "---"; cat "projects/$P/TESTER-SOURCES.md"
        echo; echo "## Which of these addresses answered just now (checked on this machine)"
        bash "$tools/scripts/check-sources.sh" "projects/$P/TESTER-SOURCES.md" 2>/dev/null
        echo "Use the ones marked OK. If one is marked NOT REACHABLE, try the site's main page, or another source, and say so."
      fi
    elif [ -z "$FIXMODE" ] && [ -z "$TFIX" ]; then
      [ ! -f "projects/$P/TESTER-EDGE-CASES.md" ] || { echo; echo "---"; cat "projects/$P/TESTER-EDGE-CASES.md"; }
    fi
    if [ "$TMODE" != report ] && [ -s "projects/$P/MISTAKES-TO-AVOID.md" ] && ! grep -q '^# MISTAKES EARLIER TASKS MADE' .handoff/PROMPT.md; then
      echo; echo "---"; echo "# MISTAKES EARLIER TASKS MADE (test for each one that fits this task)"; echo; sed '1,/^$/d' "projects/$P/MISTAKES-TO-AVOID.md"
    fi
    echo; echo "---"; echo "# FILES THE WORKER CHANGED IN THIS $([ -n "$FIXMODE" ] && echo "FIX ATTEMPT (read only these)" || echo ROUND)"
    if [ -s .handoff/CHANGED.txt ]; then cat .handoff/CHANGED.txt; else git diff --name-only "$since" "$work" -- "$PRODUCT"; fi
    echo; echo "---"; echo "# THE WORKER'S REPORT"
    cat "$win/REPORT.md" 2>/dev/null
    echo; echo "---"; echo "# WHAT THE WORKER WAS ASKED TO DO (its brief, earlier reviews and the plan)"
    echo "These are the worker's instructions, for your understanding only. Your own rules are the ones above."
    cat .handoff/PROMPT.md
  } > "$out/TESTER-PROMPT.md"
  local keep; keep="$(mktemp -d)"; for f in LAST-CHECKS.md LAST-FINDINGS.md; do [ -z "$TFIX" ] || [ ! -f ".handoff/$f" ] || cp ".handoff/$f" "$keep/"; done
  [ -z "$split" ] || cp .handoff/PART-*-REPORT.md "$keep/" 2>/dev/null
  rm -rf .handoff; mkdir -p .handoff; cp "$out/TESTER-PROMPT.md" .handoff/PROMPT.md; cp "$keep"/* .handoff/ 2>/dev/null; rm -rf "$keep"
  export GIT_AUTHOR_NAME="Agent Workflow" GIT_AUTHOR_EMAIL="agent-workflow@localhost"
  export GIT_COMMITTER_NAME="Agent Workflow" GIT_COMMITTER_EMAIL="agent-workflow@localhost"
  note "Senior tester$([ -z "$TFIX" ] || echo " (fixing)"): opencode  Model: $TESTER  Started on GitHub: $(date -u '+%Y-%m-%d %H:%M') UTC"
  # The tester's own effort level (TESTER_VARIANT, e.g. max for DeepSeek); older uploads have none: the worker's.
  ( export OPENCODE_MODEL="$TESTER" OPENCODE_VARIANT="${TVARIANT:-$VARIANT}" WORKER_TIMEOUT="$TIMEOUT" WF_OPENCODE_CONFIG="$cfgname" &&
    WF_ROOT="$tools" WF_RUN="$P-$T-round-$ROUND-tester" bash "$tools/scripts/workers/opencode.sh" ) >> "$out/TESTER.log" 2>&1 < /dev/null
  code=$?
  note "Finished on GitHub: $(date -u '+%Y-%m-%d %H:%M') UTC  Exit code: $code"
  [ "$cfgname" != opencode-checks.json ] || bash "$tools/scripts/worker-checks.sh" finish 2>&1 | sed 's/The worker ran/The tester ran/;s/The worker did not/The tester did not/' >> "$out/TESTER.log"
  [ -s .handoff/FINDINGS.md ] && cp .handoff/FINDINGS.md "$out/FINDINGS.md"
  [ -s .handoff/SUGGESTED-CHANGES.md ] && cp .handoff/SUGGESTED-CHANGES.md "$out/SUGGESTED-CHANGES.md"
  [ -z "$TFIX" ] || { tester_fix_guard "$work" "$PRODUCT" "$TDIR" "$locked" "$out" "$P/$T, round $ROUND"; kept="$TFIX_KEPT"; }
  # Only test files in the tester's own folder are kept; any other change is thrown away (all of them in report mode).
  [ -n "$TFIX" ] || while IFS= read -r f; do
    if [ "$TMODE" != report ] && [[ "$f" == "$TDIR"/* && "$f" != *..* ]]; then kept=$((kept + 1)); else note "Thrown away (outside the tester folder): $f"; fi
  done < <(git -c core.quotePath=false status --porcelain -uall | cut -c4-)
  if [ "$kept" -gt 0 ]; then
    idx="$RUNNER_TEMP/tester-index"; rm -f "$idx"
    GIT_INDEX_FILE="$idx" git read-tree "$work" && GIT_INDEX_FILE="$idx" git add -A -- "$([ -n "$TFIX" ] && echo "$PRODUCT" || echo "$TDIR")" &&
      tree="$(GIT_INDEX_FILE="$idx" git write-tree)" &&
      new="$(GIT_AUTHOR_NAME="opencode worker" GIT_AUTHOR_EMAIL="opencode@agent-workflow.local" git commit-tree "$tree" -p "$before" -m "[$P/$T] round $ROUND: $([ -n "$TFIX" ] && echo "work by opencode, fixed by the senior tester" || echo "work by opencode, tests by the senior tester")")" &&
      git branch -f tester-result "$new" && git bundle create -q "$out/work.bundle" "$before..tester-result" &&
      echo "$new" > "$out/WORK" && note "Kept $kept $([ -n "$TFIX" ] && echo "changed file(s) in $PRODUCT" || echo "test file(s) in $TDIR")." || note "Could not record the tester's files."
  elif [ "$TMODE" = report ]; then note "Report-only tester: no files kept, FINDINGS.md only."
  elif [ -n "$TFIX" ]; then note "The tester's fix step changed no product file."
  else note "The tester wrote no test files."; fi
  exit 0
}

# The guard of the tester's fix step (the owner's rule, 20 December 2026: once the tester starts fixing, it may not
# loosen, skip or delete any test it wrote before). Runs after the tester's run and before anything is kept, so the
# model cannot get round it: every earlier tester test that was changed or deleted is put back from the build's commit;
# so are the check settings files and the product's package files (a fix has no reason to change how the checks run).
# Changes outside the product are thrown away. The worker's own tests may be corrected; each change to them is listed
# for the review, with the assertions and tests it removed. Writes TESTER-GUARD.md and sets TFIX_KEPT (files kept).
GUARD_SETTINGS_RE='(^|/)(vitest|vite|jest|playwright|eslint)\.config\.[cm]?[jt]s$|(^|/)vitest\.(workspace|setup)[^/]*$|(^|/)\.eslintrc[^/]*$|(^|/)\.eslintignore$|(^|/)tsconfig[^/]*\.json$|(^|/)package(-lock)?\.json$'
GUARD_TEST_RE='(^|/)(tests?|__tests__)/|\.(test|spec)\.[cm]?[jt]sx?$'
tester_fix_guard() { # build commit, product path, tester folder, locked files (one per line), output folder, label
  local work="$1" pr="$2" tdir="$3" locked="$4" out="$5" label="$6" f put=() settings=() outside=() worker=() newtests=() code=() a r t
  TFIX_KEPT=0
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    [ -f "$f" ] && git diff --quiet "$work" -- "$f" 2>/dev/null && continue
    git checkout -q "$work" -- "$f" 2>/dev/null && put+=("$f") && echo "Guard: put back your earlier test $f (it was changed or deleted in the fix; earlier tests are locked)." >> "$out/TESTER.log"
  done <<< "$locked"
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    if [[ "$f" != "$pr"/* || "$f" == *..* ]]; then outside+=("$f"); continue; fi
    if [[ "$f" =~ $GUARD_SETTINGS_RE ]]; then
      if git cat-file -e "$work:$f" 2>/dev/null; then git checkout -q "$work" -- "$f"; else rm -f -- "$f"; fi
      settings+=("$f"); echo "Guard: put back $f (check settings and package files stay as the build left them)." >> "$out/TESTER.log"; continue
    fi
    TFIX_KEPT=$((TFIX_KEPT + 1))
    if [[ "$f" == "$tdir"/* ]]; then newtests+=("$f")
    elif [[ "$f" =~ $GUARD_TEST_RE ]]; then
      a="$(git diff -U0 "$work" -- "$f" 2>/dev/null | grep -c '^+[^+]')"; r="$(git diff -U0 "$work" -- "$f" 2>/dev/null | grep -E '^-[^-]' | grep -c 'expect(')"
      t="$(git diff -U0 "$work" -- "$f" 2>/dev/null | grep -cE '^-[^-][[:space:]]*(it|test)(\.[a-z]+)?[[:space:]]*\(')"
      [ -f "$f" ] || { a=0; r="all"; t="all"; }
      worker+=("$f: $r assertion line(s) and $t test(s) removed, $a line(s) added")
    else code+=("$f"); fi
  done < <(git -c core.quotePath=false status --porcelain -uall | cut -c4-)
  for f in "${outside[@]}"; do echo "Thrown away (outside the product): $f" >> "$out/TESTER.log"; done
  list() { if [ "$#" -eq 0 ]; then echo "None."; else printf -- '- %s\n' "$@"; fi; }
  {
    echo "# Tester fix guard, $label"; echo
    echo "The build failed its checks, so the senior tester fixed the code itself (the owner's rule, 20 December 2026). Its earlier tests were locked: whatever the run did to them was put back before anything was kept."
    echo; echo "## Locked tests (each must have the same id in the round's commit: git rev-parse HEAD:<path>)"; echo
    if [ -z "$locked" ]; then echo "None (the tester kept no tests in the build's run)."
    else while IFS= read -r f; do [ -z "$f" ] || echo "- \`$f\` $(git rev-parse "$work:$f")"; done <<< "$locked"; fi
    echo; echo "## Earlier tests the run changed or deleted, put back by the guard"; echo; list "${put[@]}"
    echo; echo "## Check settings and package files the run changed, put back by the guard"; echo; list "${settings[@]}"
    echo; echo "## Changes outside the product, thrown away"; echo; list "${outside[@]}"
    echo; echo "## The worker's tests the tester changed (the review judges each: a correction, never a loosened test)"; echo; list "${worker[@]}"
    echo; echo "## New tests by the tester"; echo; list "${newtests[@]}"
    echo; echo "## Code files the tester changed"; echo; list "${code[@]}"
  } > "$out/TESTER-GUARD.md"
}

# The problems of a failed attempt, one per line: the checks' failures (F1, F2, ...) and the tester's findings (T1, ...).
problem_list() { # artifacts folder
  local in="$1" n
  echo "### Problems to fix: where each one is, and its exact error"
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
}

# The short hand-off note for a fix attempt (the owner's rule, 17 December 2026): what the task is for, what the
# earlier attempt changed, each problem with where it is and its exact error, and how to work: fix only those,
# test only the fixes (quick wf-check), and leave the full checks to GitHub's final run. Printed to stdout.
fix_note() { # project, task, round base, earlier work, artifacts folder, this attempt, CHECKS, earlier prompt
  local p="$1" t="$2" base="$3" work="$4" in="$5" att="$6" checks="$7" old="$8" product goal
  product="projects/$p/product"
  echo "Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task."
  echo; echo "## Hand-off note for attempt $att"
  echo; echo "### What the task is for"
  goal="$(awk '/^# YOUR TASK$/{t=1} t&&/^## Goal/{g=1;next} g&&/^#/{exit} g' "$old" | sed '/^$/d' | head -n 8)"
  echo "${goal:-See the Goal part of your brief below.}"
  echo "Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them."
  echo; echo "### What the earlier attempts changed (files)"
  git diff --name-only "$base" "$work" -- "$product" 2>/dev/null | head -n 40 | sed 's/^/- /'
  echo; problem_list "$in"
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

# The hand-off note for the tester's fix step (the owner's rule, 20 December 2026), printed to stdout: what the task is
# for, what the build changed, each problem with where it is and its exact error (problem_list), and how to work.
tester_fix_note() { # project, task, round base, build commit, artifacts folder, worker's prompt, TESTER_CHECKS
  local p="$1" t="$2" base="$3" work="$4" in="$5" old="$6" checks="$7" goal
  echo "# THE BUILD FAILED ITS CHECKS: YOU FIX IT (the owner's rule, 20 December 2026)"
  echo "The worker built this task once and does not get a second try. Your tests from the build's run are in your folder; the problems below come from the automatic checks and from your own findings. Fix the product's code so that every real problem is gone."
  echo; echo "### What the task is for"
  goal="$(awk '/^# YOUR TASK$/{t=1} t&&/^## Goal/{g=1;next} g&&/^#/{exit} g' "$old" | sed '/^$/d' | head -n 8)"
  echo "${goal:-See the Goal part of the brief, in the prompt of the worker below.}"
  echo; echo "### What the build changed (files)"
  git diff --name-only "$base" "$work" -- "projects/$p/product" 2>/dev/null | head -n 60 | sed 's/^/- /'
  echo; problem_list "$in"
  echo; echo "Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md."
  echo; echo "### How to work"
  echo "1. Follow your rules above. Fix every problem above in the product's code; read only the files a problem points to and what they call."
  echo "2. Every place of a problem counts: search the whole product folder for the same code, pattern or text, and fix them all (or the one shared helper)."
  if [ "$checks" = yes ]; then
    echo "3. While you fix, test with the quick check (.handoff/QUICK-TESTS.txt, then wf-check). Before you hand back, run the FULL checks once (empty QUICK-TESTS.txt, then wf-check), fix what fails that is not a known failure, and copy the last full run's result lines into FINDINGS.md."
  else
    echo "3. You cannot run the checks in this run: check each fix by reading the failing test and the code it calls. GitHub runs every check at the end."
  fi
  echo "4. In FINDINGS.md, list every problem by its number (F1, T1, ...): fixed or not, and how."
}

# The automatic loop (the owner's rule, 15 December 2026): no Claude between attempts. Runs in the publish job, in a
# checkout of this attempt's start commit, with the artifacts of the worker, tester and checks jobs in $2.
run_next() { # worker copy, artifacts folder
  local wt="$1" in="$2" auto att rs base round p t work parent mode="" why="" plan new tree idx blob f branch hist esc="" escv="" phase
  cd "$wt" || exit 1
  auto="$(job_value "$wt" AUTO 2>/dev/null)"; [ "$auto" = yes ] || { echo final; return; }
  # PHASE=testerfix (the owner's rule, 20 December 2026): the senior tester's fix step after the one build; nothing
  # follows it but the review. WORKER=done covers it, and rounds whose worker ran on the computer (test-github).
  phase="$(job_value "$wt" PHASE 2>/dev/null)"
  [ "$(job_value "$wt" WORKER 2>/dev/null)" != done ] || { echo final; return; }
  p="$(job_value "$wt" P)" && t="$(job_value "$wt" T)" && round="$(job_value "$wt" ROUND)" || { echo final; return; }
  att="$(job_value "$wt" ATTEMPT)"; att="${att:-1}"; rs="$(job_value "$wt" RESTARTS)"; rs="${rs:-0}"
  local part; part="$(job_value "$wt" PART 2>/dev/null)"
  local grs; grs="$(job_value "$wt" GATE_RESTARTS 2>/dev/null)"; grs="${grs:-0}"
  base="$(job_value "$wt" BASE)"; [ -n "$base" ] || base="$(git rev-parse HEAD~1)"
  # Which commit holds this attempt's work: the tester's (work plus its tests), else the worker's, else none.
  work=""
  for f in "$in/tester" "$in/worker"; do
    [ -s "$f/WORK" ] || continue
    work="$(cat "$f/WORK")"; [ ! -f "$f/work.bundle" ] || git fetch -q "$f/work.bundle" "$work" 2>/dev/null; break
  done
  if [ "$(cat "$in/worker/FINISHED" 2>/dev/null)" != true ]; then
    if [ -s "$in/worker/GATE.md" ]; then
      # A gate restart has its own count (at most 2 a round), so it never uses up the restarts after a stopped run.
      [ "$grs" -lt 2 ] || { echo final; return; }
      mode=restart; grs=$((grs + 1)); why="MISTAKES-CHECK.md did not pass the mistakes gate"
    else
      # A run stopped by the time limit (exit code 124) is restarted at most twice, so that with 150 minutes a run the
      # whole build stays at 7.5 hours (22 December 2026); a run that stopped for another reason, 3 times.
      local most=3; [ "$(tr -dc 0-9 < "$in/worker/EXIT" 2>/dev/null)" != 124 ] || most=2
      [ "$rs" -lt "$most" ] || { echo final; return; }
      mode=restart; rs=$((rs + 1)); why="The run stopped or did not report back"
    fi
    parent="${work:-$(git rev-parse HEAD~1)}"
  else
    [ -z "$part" ] || { echo final; return; }   # a finished part has no tester and no checks of its own
    local failed=""
    [ -f "$in/checks/PRECHECK.md" ] || failed=1
    grep -qs '^RESULT: FAILED' "$in/checks/PRECHECK.md" && failed=1
    grep -qs '^TESTER-VERDICT: *FAIL' "$in/tester/FINDINGS.md" && failed=1
    [ -n "$failed" ] || { echo final; return; }
    # TESTER_FIX=yes (the owner's rule, 20 December 2026: "DeepSeek builds once"): the build failed its checks or the
    # tester's tests, so the senior tester fixes the code itself in one more run, its earlier tests locked. No second
    # worker attempt. Then the full checks and the Opus review, whatever the fix step's result (the review fixes the rest).
    if [ "$(job_value "$wt" TESTER_FIX 2>/dev/null)" = yes ] && [ -n "$(job_value "$wt" TESTER 2>/dev/null)" ] &&
       [ "$(job_value "$wt" TESTER_MODE 2>/dev/null)" != report ]; then
      mode=testerfix; att=$((att + 1)); parent="$work"; why="The build's automatic checks or the tester's tests failed"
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
  local tmp parts=(); tmp="$(mktemp -d)"
  # History of the attempts, for the final RUN.log.
  { git show HEAD:.handoff/HISTORY.md 2>/dev/null
    echo "## Round $round, attempt $([ "$mode" = restart ] && echo "$att" || echo $((att - 1))) (restarts before it: $([ "$mode" = restart ] && echo $((rs - 1)) || echo "$rs")): $why. Next: $mode."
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
  # The tester's fix step: no worker runs, so the worker's prompt stays as it was (the tester reads it for context) and
  # the tester gets its own hand-off note.
  if [ "$mode" = testerfix ]; then
    : > "$tmp/section.md"
    tester_fix_note "$p" "$t" "$base" "$parent" "$in" "$tmp/old.md" "$(job_value "$wt" TESTER_CHECKS 2>/dev/null)" > "$tmp/FIX-NOTE.md"
  fi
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
      testerfix) echo "WORKER=done"; echo "PHASE=testerfix" ;;
      restart) [ -z "$phase" ] || echo "PHASE=$phase" ;;
    esac; } >> "$tmp/job.env"
  # The tester's fix step: no worker runs, so the build's report and log book go with it, and the tester gets the
  # list of every file the build changed.
  if [ "$mode" = testerfix ]; then
    for f in REPORT.md LOGBOOK.md; do cp "$in/worker/$f" "$tmp/$f" 2>/dev/null || git show "HEAD:.handoff/$f" > "$tmp/$f" 2>/dev/null || echo "(not kept)" > "$tmp/$f"; done
    cp "$in/worker/MISTAKES-CHECK.md" "$tmp/" 2>/dev/null || git show HEAD:.handoff/MISTAKES-CHECK.md > "$tmp/MISTAKES-CHECK.md" 2>/dev/null || rm -f "$tmp/MISTAKES-CHECK.md"
    { echo "Changed by the build (with the tester's tests):"; git diff --name-only "$base" "$parent" -- "projects/$p/product"; } > "$tmp/CHANGED.txt"
  fi
  idx="$tmp/index"
  GIT_INDEX_FILE="$idx" git read-tree "$parent" || { echo final; return; }
  # The workflow and its scripts come from this start commit, never from the worker's copy.
  for f in .github scripts templates; do
    GIT_INDEX_FILE="$idx" git rm -r -q --cached --ignore-unmatch -- "$f" && GIT_INDEX_FILE="$idx" git read-tree --prefix="$f/" "HEAD:$f"
  done
  # The hand-off note and the full output it was made from (a restart keeps the ones of its attempt).
  if [ "$mode" = attempt ] || [ "$mode" = testerfix ]; then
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
  # The role files and builders' reports of a split task go with every attempt.
  while IFS= read -r f; do git show "HEAD:$f" > "$tmp/$(basename "$f")"; parts+=("$(basename "$f")"); done < <(git ls-tree --name-only HEAD .handoff/ | grep '/PART-')
  for f in "${parts[@]}" PROMPT.md job.env HISTORY.md FIX-NOTE.md LAST-CHECKS.md LAST-FINDINGS.md REPORT.md LOGBOOK.md CHANGED.txt MISTAKES-LIST.md MISTAKES-CHECK.md; do
    [ -f "$tmp/$f" ] || continue
    blob="$(git hash-object -w "$tmp/$f")" && GIT_INDEX_FILE="$idx" git update-index --add --cacheinfo "100644,$blob,.handoff/$f"
  done
  tree="$(GIT_INDEX_FILE="$idx" git write-tree)" &&
    new="$(git -c user.name="Agent Workflow" -c user.email="agent-workflow@localhost" commit-tree "$tree" -p "$parent" -m "[$p/$t] round $round, attempt $att: start on GitHub ($mode)")" ||
    { echo final; return; }
  branch="cloud/$p/$t/r$round${part:+-p$part}-a$att$([ "$mode" != testerfix ] || echo t)/start"   # the tester's fix step: r1-a2t
  git push -q --force origin "$new:refs/heads/$branch" >&2 || { echo final; return; }
  gh workflow run opencode-round.yml --ref "$branch" >&2 || { echo final; return; }
  echo "Started $branch ($mode)." >&2
  echo continued
}

case "${1:-}" in
  job) job_value "$2" "$3"; exit ;;
  worker) ;;
  tester) run_tester "${@:2}"; exit ;;
  next)
    d="$(run_next "${@:2}")"
    # A builder's part that is done, or stopped for good: keep its work and join the parts when all are done.
    if [ "$d" = final ] && [ -n "$(job_value "$2" PART 2>/dev/null)" ]; then d="$(bash "$(dirname "${BASH_SOURCE[0]}")/split-build.sh" part-end "${@:2}")"; fi
    [ -n "$d" ] && echo "$d"; exit ;;
  *) sed -n '2,17p' "$0"; exit 1 ;;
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
  if [ "$(job_value "$wt" PHASE 2>/dev/null)" = testerfix ]; then
    echo "Worker: none (the senior tester fixes the build's failures; no second worker try): $(date -u '+%Y-%m-%d %H:%M') UTC" > "$out/RUN.log"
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
  # So they do for the joining builder of a split task: it writes the browser tests of the whole.
  if bash "$tools/scripts/worker-checks.sh" setup "$tools" "$wt" "$PRODUCT" "$ROUND" $({ [ "${att:-1}" -gt 1 ] || [ "$(job_value "$wt" JOIN 2>/dev/null)" = yes ]; } && echo e2e) >> "$out/RUN.log" 2>&1; then cfgname=opencode-checks.json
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
# The joining builder must leave no marker of a clash between the parts.
if [ "$(git show "$start_commit:.handoff/job.env" | sed -n 's/^JOIN=//p' | tr -d '\r')" = yes ] && left="$(git grep -lE '^(<<<<<<< |>>>>>>> )' HEAD -- "$PRODUCT" | cut -d: -f2-)" && [ -n "$left" ]; then
  { echo "Clash markers are left in:"; echo "$left"; } >> "$out/RUN.log"; echo false > "$out/FINISHED"
fi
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
