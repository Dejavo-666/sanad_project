#!/usr/bin/env bash
# Runs a command, keeps its whole output in a file and shows only what matters: the result, the lines that look like
# failures and the end. A Claude conversation sends everything it has read again at every step, so a long test log
# costs far more than the run (the owner's request of 22 December 2026). The exit code is the command's own.
#
#   bash scripts/quiet.sh <name> <command> [arguments]     (one command; for several: bash -c "a && b")
#   QUIET_DIR=<folder>  where the logs go (default: $TMPDIR/sanad-logs)
set -uo pipefail
[ $# -ge 2 ] || { echo "Usage: bash scripts/quiet.sh <name> <command> [arguments]" >&2; exit 2; }
name="$(printf '%s' "$1" | tr -c 'A-Za-z0-9._-' '-')"; shift
dir="${QUIET_DIR:-${TMPDIR:-/tmp}/sanad-logs}"; mkdir -p "$dir" || exit 2
log="$dir/$name-$(date +%H%M%S)-$$.log"; start="$(date +%s)"
"$@" > "$log" 2>&1 < /dev/null; code=$?
lines="$(wc -l < "$log" | tr -d ' ')"
echo "$name: exit code $code, $(( $(date +%s) - start )) s, $lines lines, full log: $log"
clean() { sed -e 's/\x1b\[[0-9;]*[A-Za-z]//g' -e 's/\r$//' "$log" | grep -avE '^\{"ts":|^(stdout|stderr) \|' | cut -c1-300; }
if [ "$code" -ne 0 ]; then
  bad="$(clean | grep -anE '(^|[^a-zA-Z])(FAIL|FAILED|ERROR|Error:|error TS[0-9]+|AssertionError|Timed out|timed out)|✘|×|✖| error  ' || true)"
  if [ -n "$bad" ]; then
    n="$(wc -l <<< "$bad" | tr -d ' ')"
    echo "Lines that look like failures ($n$([ "$n" -le 40 ] || echo ", the first 40 shown")):"; head -n 40 <<< "$bad"
  fi
  echo "End of the log:"; clean | tail -n 25
else echo "End of the log:"; clean | tail -n 8; fi
[ "$code" -eq 0 ] || echo "More: grep -n '<test or file name>' $log"
exit "$code"
