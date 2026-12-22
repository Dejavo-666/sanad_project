#!/usr/bin/env bash
# Lets a GitHub worker run the product's checks itself, while it works (the owner's rule, 15 December 2026:
# only for the models named in GITHUB_WORKER_CHECKS in workflow.conf). Runs on a GitHub machine only.
#   worker-checks.sh setup <tools folder> <worker copy> <product path> <round>
#       makes the user "wfcheck" and the command "wf-check" the worker may type. Needs sudo (GitHub machines have it).
#   worker-checks.sh run [test file...]
#       what "wf-check" does: copies the product folder as it is now and runs the same checks as the checks job
#       (install, typecheck, lint, lint warnings and repeated mistakes compared with main, test, build) as the user "wfcheck", then prints the result. With test files, named
#       after it or listed in .handoff/QUICK-TESTS.txt (a fix attempt, the owner's rule of 17 December 2026; the model
#       may type only "wf-check", so it lists them in that file): typecheck, lint and only those tests, no build.
#       The libraries are installed again only when package-lock.json changed since the last run.
#       Set up with "e2e" (a fix attempt, the owner's rule of 17 December 2026 14:13 UTC), a full run also runs every
#       browser test, as GitHub's final check does.
#   worker-checks.sh finish
#       after the worker's run: stops any check still running and prints how often the worker ran them.
# The checks run the product's own code, so they never run as the worker's user: "wfcheck" gets a clean environment,
# cannot read the OpenCode key from the worker's processes, and cannot change the worker's copy.
set -uo pipefail
die() { echo "ERROR: $*" >&2; exit 1; }

U=wfcheck
TOOLS=/opt/wf-check            # root-owned copy of the workflow's scripts, read by wfcheck
HOMEDIR=/home/$U
RUNS=$HOMEDIR/runs             # one folder per run: PRECHECK.md, logs, EXIT
WAIT=100                       # seconds one call waits; OpenCode stops a command after about 2 minutes

as_user() { sudo -n -u "$U" -H "$@"; }

setup() { # tools folder, worker copy, product path, round [, e2e]
  local tools="$1" wt="$2" product="$3" round="$4" e2e="${5:-}" node
  [[ "$product" =~ ^projects/[a-z0-9][a-z0-9-]{0,40}/product$ && "$round" =~ ^[0-9]+$ ]] || die "Bad product or round."
  sudo -n true 2>/dev/null || die "No sudo on this machine."
  node="$(command -v node)" || die "Node.js is not installed."
  id "$U" >/dev/null 2>&1 || sudo -n useradd -m -s /bin/bash "$U" || die "Could not make the user $U."
  # Nothing in the worker's home is for wfcheck (its logs, OpenCode's files).
  chmod o-rwx "$HOME" 2>/dev/null
  sudo -n rm -rf "$TOOLS" && sudo -n mkdir -p "$TOOLS" &&
    sudo -n cp -r "$tools/scripts" "$tools/templates" "$tools/workflow.conf" "$TOOLS/" &&
    sudo -n chmod -R a+rX,go-w "$TOOLS" || die "Could not copy the workflow's scripts."
  printf 'SRC=%q\nPRODUCT=%q\nROUND=%q\nNODE_BIN=%q\nQUICK_LIST=%q\nE2E=%q\n' "$wt/$product" "$product" "$round" "$(dirname "$node")" "$wt/.handoff/QUICK-TESTS.txt" "$([ "$e2e" = e2e ] && echo 1)" |
    sudo -n tee "$TOOLS/job" >/dev/null || die "Could not save the round's settings."
  printf '#!/usr/bin/env bash\nexec bash %s/scripts/worker-checks.sh run "$@"\n' "$TOOLS" |
    sudo -n tee /usr/local/bin/wf-check >/dev/null && sudo -n chmod 755 /usr/local/bin/wf-check || die "Could not install wf-check."
  # What main's product already has does not count in the habit checks (wf.sh habits-baseline).
  # So do lint warnings main's product already has (scripts/lint-warnings.mjs, the owner's rule of 20 December 2026).
  bash "$tools/scripts/wf.sh" habits-baseline "$wt" "$product" "${RUNNER_TEMP:-/tmp}/habits-baseline.txt" "${RUNNER_TEMP:-/tmp}/wf-main-product" >/dev/null 2>&1
  [ ! -s "${RUNNER_TEMP:-/tmp}/habits-baseline.txt" ] || sudo -n cp "${RUNNER_TEMP:-/tmp}/habits-baseline.txt" "$TOOLS/habits-baseline.txt"
  [ ! -d "${RUNNER_TEMP:-/tmp}/wf-main-product" ] || { sudo -n cp -r "${RUNNER_TEMP:-/tmp}/wf-main-product" "$TOOLS/main-product" && sudo -n chmod -R a+rX,go-w "$TOOLS/main-product"; }
  rm -rf "${RUNNER_TEMP:-/tmp}/wf-main-product"
  sudo -n rm -rf "$RUNS" && as_user mkdir -p "$RUNS" || die "Could not prepare the check folder."
  echo "wf-check is ready: the product's checks run as the user $U (Node $("$node" --version))."
}

# A run is busy while it has no EXIT file and wfcheck still has the checks running.
latest() { sudo -n ls -1 "$RUNS" 2>/dev/null | grep -E '^[0-9]+$' | sort -n | tail -n 1; }
busy() { [ -n "$1" ] && ! sudo -n test -f "$RUNS/$1/EXIT" && pgrep -u "$U" -f "wf.sh ci-checks" >/dev/null; }

show() { # run number
  local r="$1" code
  code="$(sudo -n cat "$RUNS/$r/EXIT" 2>/dev/null)"
  echo "wf-check run $r: the product folder as it was at $(sudo -n cat "$RUNS/$r/STARTED" 2>/dev/null) UTC."
  echo "If you changed product files after that, run wf-check again before you rely on this."; echo
  if sudo -n test -s "$RUNS/$r/PRECHECK.md"; then sudo -n cat "$RUNS/$r/PRECHECK.md"
  else
    echo "The checks did not run (exit code ${code:-unknown}). End of their output:"; echo
    sudo -n tail -n 40 "$RUNS/$r/run.log" 2>/dev/null | cut -c1-600
    sudo -n test -f "$RUNS/$r/EXIT" || echo "(The run stopped without finishing. Run wf-check again.)"
  fi
}

run() {
  cd / || exit 1
  # shellcheck disable=SC1091
  source "$TOOLS/job" || die "wf-check is not set up on this machine."
  local r i dest f quick=() lock skip="" ok='^[][A-Za-z0-9._@+/-]+$'
  # Test files to run on their own (relative to the product folder; a leading product path is accepted).
  local names=("$@")
  if [ ${#names[@]} -eq 0 ] && [ -n "${QUICK_LIST:-}" ] && [ -s "$QUICK_LIST" ]; then
    mapfile -t names < <(tr -d '\r' < "$QUICK_LIST" | sed 's/^ *- *//; s/^ *//; s/ *$//' | grep -v '^$' | grep -v '^#')
  fi
  for f in ${names[@]+"${names[@]}"}; do
    f="${f#./}"; f="${f#"$PRODUCT"/}"
    [[ "$f" =~ $ok && "$f" != *..* && "$f" != /* ]] || die "Not a test file in the product folder: $f"
    quick+=("$f")
  done
  [ ${#quick[@]} -le 30 ] || die "Name at most 30 test files."
  r="$(latest)"
  if ! busy "$r"; then
    r=$(( ${r:-0} + 1 )); dest="$HOMEDIR/w/$PRODUCT"
    lock="$(sudo -n sha256sum "$SRC/package-lock.json" 2>/dev/null | cut -c1-64)"
    # The installed libraries are kept when package-lock.json is the same as at the last run that installed them.
    if [ -n "$lock" ] && [ "$(sudo -n cat "$HOMEDIR/lock.sha" 2>/dev/null)" = "$lock" ] && sudo -n test -d "$dest/node_modules"; then
      as_user rm -rf "$HOMEDIR/nm" && as_user mv "$dest/node_modules" "$HOMEDIR/nm" && skip=1
    fi
    # A fresh copy each time, so the checks see exactly the worker's current files and nothing older.
    as_user rm -rf "$HOMEDIR/w" && as_user mkdir -p "$dest" "$RUNS/$r" || die "Could not prepare the copy."
    sudo -n tar -C "$SRC" --exclude=./node_modules --exclude=./.next -cf - . | as_user tar -C "$dest" -xf - ||
      die "Could not copy the product folder."
    # The project's known failures (they do not count) sit next to the product folder.
    ! sudo -n test -f "$(dirname "$SRC")/KNOWN-FAILURES.md" ||
      sudo -n cat "$(dirname "$SRC")/KNOWN-FAILURES.md" | as_user tee "$(dirname "$dest")/KNOWN-FAILURES.md" >/dev/null
    # So are the habit checks' list of what the product already had (scripts/habit-checks.mjs).
    ! sudo -n test -f "$(dirname "$SRC")/HABITS-BASELINE.txt" ||
      sudo -n cat "$(dirname "$SRC")/HABITS-BASELINE.txt" | as_user tee "$(dirname "$dest")/HABITS-BASELINE.txt" >/dev/null
    [ -z "$skip" ] || as_user mv "$HOMEDIR/nm" "$dest/node_modules" || skip=""
    [ -n "$skip" ] || as_user rm -f "$HOMEDIR/lock.sha"
    date -u '+%Y-%m-%d %H:%M:%S' | as_user tee "$RUNS/$r/STARTED" >/dev/null
    # The output folder is two levels below the copy's root, so ci-checks hides "$HOMEDIR/w/" in its output.
    sudo -n -b -u "$U" -H /usr/bin/env -i PATH="$NODE_BIN:/usr/local/bin:/usr/bin:/bin" HOME="$HOMEDIR" LANG=C.UTF-8 \
      WF_HABITS_BASELINE="$([ -f "$TOOLS/habits-baseline.txt" ] && echo "$TOOLS/habits-baseline.txt")" WF_MAIN_PRODUCT="$([ -d "$TOOLS/main-product" ] && echo "$TOOLS/main-product")" WF_SKIP_INSTALL="$skip" WF_QUICK_TESTS="${quick[*]}" WF_E2E="$([ ${#quick[@]} -eq 0 ] && [ "${E2E:-}" = 1 ] && echo 1)" \
      /usr/bin/setsid /bin/bash -c 'bash "$1/scripts/wf.sh" ci-checks "$2" "$3" "$4" > "$3/run.log" 2>&1; c=$?; echo $c > "$3/EXIT"; [ "$c" = 2 ] || [ -z "$5" ] || echo "$5" > "$HOME/lock.sha"' \
      _ "$TOOLS" "$dest" "$RUNS/$r" "$ROUND" "$lock" || die "Could not start the checks."
    if [ ${#quick[@]} -gt 0 ]; then echo "Started a quick check (run $r): typecheck, lint and ${#quick[@]} test file(s)."
    else echo "Started the checks (run $r). They take a few minutes."; fi
    sleep 3
  else echo "Checks are already running (run $r). Waiting for them."; fi
  for ((i = 0; i < WAIT; i += 5)); do
    sudo -n test -f "$RUNS/$r/EXIT" && { echo; show "$r"; return 0; }
    sleep 5
  done
  echo "Still running. Type wf-check again to wait for the result."
}

finish() {
  local r last
  sudo -n pkill -u "$U" 2>/dev/null
  r="$(latest)"
  if [ -z "$r" ]; then echo "The worker did not run wf-check."; return 0; fi
  last="$(sudo -n grep -h '^RESULT:' "$RUNS/$r/PRECHECK.md" 2>/dev/null | tail -n 1)"
  echo "The worker ran wf-check $r time(s). Last run: ${last:-did not finish}."
}

case "${1:-}" in
  setup) shift; [ $# -eq 4 ] || [ $# -eq 5 ] || die "Usage: setup <tools folder> <worker copy> <product path> <round> [e2e]"; setup "$@" ;;
  run) shift; run "$@" ;;
  finish) finish ;;
  *) sed -n '2,12p' "$0"; exit 1 ;;
esac
