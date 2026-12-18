#!/usr/bin/env bash
# Runs when the editor opens: shows the app's link and its progress until it is ready.
source "$(dirname "$0")/common.sh"
echo
echo "  Sanad app link (works once it says ready): $(app_url)"
echo "  Or open the Ports tab and tap the globe next to \"Sanad app\"."
echo
touch "$LOG"
exec tail -n +1 -f "$LOG"
