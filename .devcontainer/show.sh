#!/usr/bin/env bash
# Runs when the editor opens: shows the app's progress, then its link once it answers.
source "$(dirname "$0")/common.sh"
echo
echo "  Getting Sanad ready. Its link appears here when it is done."
echo
touch "$LOG"
tail -n +1 -f "$LOG" & tailer=$!
for _ in $(seq 1 900); do # up to 30 minutes
  if curl -fsS -o /dev/null "http://localhost:$PORT/api/health" 2>/dev/null; then
    kill "$tailer" 2>/dev/null
    echo
    echo "  Sanad is open: $(app_url)"
    echo "  Tap the link, or open the Ports tab and tap the globe next to \"Sanad app\"."
    echo
    exit 0
  fi
  if grep -q "Sanad could not start" "$LOG"; then sleep 1; kill "$tailer" 2>/dev/null; exit 0; fi
  sleep 2
done
kill "$tailer" 2>/dev/null
echo
echo "  Sanad is still not answering. To try again, stop the codespace and open it again."
