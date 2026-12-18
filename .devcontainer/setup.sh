#!/usr/bin/env bash
# Runs once when the codespace is created: libraries and the .env file.
set -euo pipefail
source "$(dirname "$0")/common.sh"
ensure_install
ensure_env
echo "Sanad is set up. It builds and starts by itself; the link is $(app_url)"
