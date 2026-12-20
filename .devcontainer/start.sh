#!/usr/bin/env bash
# Runs on every start of the codespace: builds the app when the code changed, then runs it on port 3000
# in the background (output in /tmp/sanad-app.log), so the start finishes at once.
set -euo pipefail
source "$(dirname "$0")/common.sh"

if curl -fsS -o /dev/null "http://localhost:$PORT/api/health" 2>/dev/null; then
  echo "Sanad is already running at $(app_url)"; exit 0
fi

run() {
  set -eE
  # One start at a time: the lock stays held while the app runs.
  exec 9>"$LOCK"
  if ! flock -n 9; then echo "Sanad is already starting."; exit 0; fi
  : > "$LOG"
  trap 'echo; echo "Sanad could not start. The lines above say why. To try again, stop the codespace and open it again."' ERR
  echo "Starting Sanad. This takes a few minutes the first time."
  ensure_install
  ensure_env
  cd "$PRODUCT"
  local stamp=".next/sanad-build-commit" now
  # Rebuild when the commit or any change in the app's files differs from the last build.
  now="$({ git rev-parse HEAD; git diff HEAD -- .; git ls-files -o --exclude-standard -z -- . | xargs -0 -r sha256sum; } 2>/dev/null | sha256sum | cut -c1-16 || true)"
  git rev-parse HEAD >/dev/null 2>&1 || now="nogit-$(date +%s)" # without git, always rebuild
  if [ ! -f .next/BUILD_ID ] || [ ! -f "$stamp" ] || [ "$(cat "$stamp")" != "$now" ]; then
    echo "Building the app..."
    npm run build
    echo "$now" > "$stamp"
  fi
  echo "Starting the server..."
  trap - ERR
  exec node_modules/.bin/next start -p "$PORT"
}

export -f run ensure_install ensure_env set_var lock_hash app_url
export PRODUCT LOG LOCK PORT
setsid nohup bash -c run >> "$LOG" 2>&1 < /dev/null &
echo "Sanad is starting in the background; progress is in $LOG"
