#!/usr/bin/env bash
# Gemini worker, through Google's Antigravity CLI (agy).
# See TEMPLATE.sh for what a worker file must do.
set -uo pipefail

# The installer's folder may not be on PATH yet in this shell.
[ -n "${LOCALAPPDATA:-}" ] && command -v cygpath >/dev/null && PATH="$PATH:$(cygpath -u "$LOCALAPPDATA")/agy/bin"
PATH="$PATH:$HOME/.local/bin"
command -v agy >/dev/null || { echo "Antigravity CLI (agy) is not installed. See README.md."; exit 127; }

auth="${GEMINI_AUTH:-auto}"
[ "$auth" = auto ] && { [ -n "${GEMINI_API_KEY:-}" ] && auth=apikey || auth=google; }

# The full task is in a file because Windows limits how long a command can be.
args=(-p "Read the file .handoff/PROMPT.md in the current folder and carry out everything it says."
      --output-format stream-json --print-timeout "${WORKER_TIMEOUT:-45m}")
[ -n "${WORKER_MODEL:-}" ] && args+=(--model "$WORKER_MODEL")

case "$auth" in
  apikey)
    [ -n "${GEMINI_API_KEY:-}" ] || { echo "GEMINI_API_KEY is not set."; exit 1; }
    read -ra more <<< "${AGY_ARGS_APIKEY:-}" ;;
  google)
    unset GEMINI_API_KEY
    read -ra more <<< "${AGY_ARGS_GOOGLE:-}" ;;
  *) echo "GEMINI_AUTH must be auto, google or apikey."; exit 1 ;;
esac

# Settings for this run only: sign-in type and the commands Gemini may run.
settings="$WF_ROOT/scripts/workers/agy-$auth.json"
command -v cygpath >/dev/null && settings="$(cygpath -m "$settings")"
args+=(--settings "$settings")

# In edits mode one refused command ends the whole run, so tell the worker.
if [[ " ${more[*]-} " == *" accept-edits "* ]]; then
  echo "Edits mode: Gemini can change files but not run commands, except those in agy-$auth.json."
  {
    echo; echo "---"; echo "# LIMITS FOR THIS RUN"
    echo "You can read and write files in the current folder with your file tools. Do not run any shell command, because a refused command ends your whole run. The only exceptions, typed exactly as shown without the command( ) part:"
    grep -o 'command([^"]*)' "$WF_ROOT/scripts/workers/agy-$auth.json"
    echo "If the task needs other commands or checks, do not run them. List them in the report under 'Checks not run' so the supervisor can run them."
  } >> .handoff/PROMPT.md
fi

quota() { echo "Gemini quota $1:"; timeout 60 agy usage </dev/null 2>/dev/null | grep "^Gemini" || echo "not available"; }
# Every step Gemini takes goes to a detailed log, so a blocked step can be traced.
# It stays in .wt/logs on this computer and is never saved to git.
logs="$WF_ROOT/.wt/logs"; mkdir -p "$logs"
detail="$logs/${WF_RUN:-check}-$(date '+%Y%m%d-%H%M%S')"
logfile="$detail.cli.log"; command -v cygpath >/dev/null && logfile="$(cygpath -m "$logfile")"
args+=(--log-file "$logfile")
echo "Detailed log: ${detail#"$WF_ROOT"/}.steps.jsonl and .cli.log"

quota before
agy "${args[@]}" ${more[@]+"${more[@]}"} > "$detail.steps.jsonl"
code=$?
blocked="$(grep '"state":"ERROR"' "$detail.steps.jsonl" | grep -i 'permission' | cut -c1-900)"
[ -z "$blocked" ] || { echo "Blocked steps:"; echo "$blocked"; }
quota after
exit $code
