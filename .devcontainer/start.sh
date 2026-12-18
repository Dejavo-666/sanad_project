#!/usr/bin/env bash
# Runs on every start of the codespace: builds the app when the code changed, then runs it on port 3000
# in the background (output in /tmp/sanad-app.log), so the start finishes at once.
set -euo pipefail
source "$(dirname "$0")/common.sh"

if curl -fsS -o /dev/null "http://localhost:$PORT/api/health" 2>/dev/null; then
  echo "Sanad is already running at $(app_url)"; exit 0
fi

run() {
  set -e
  echo "Starting Sanad. This takes a few minutes the first time."
  ensure_install
  ensure_env
  cd "$PRODUCT"
  local head stamp=".next/sanad-build-commit"
  head="$(git rev-parse HEAD 2>/dev/null || echo unknown)$(git status --porcelain -- . 2>/dev/null | sha256sum | cut -c1-12)"
  if [ ! -f .next/BUILD_ID ] || [ ! -f "$stamp" ] || [ "$(cat "$stamp")" != "$head" ]; then
    echo "Building the app..."
    npm run build
    echo "$head" > "$stamp"
  fi
  echo "Sanad is ready: $(app_url)"
  exec node_modules/.bin/next start -p "$PORT"
}

: > "$LOG"
export -f run ensure_install ensure_env set_var lock_hash app_url
export PRODUCT LOG PORT
setsid nohup bash -c run >> "$LOG" 2>&1 < /dev/null &
echo "Sanad is starting in the background; progress is in $LOG"
