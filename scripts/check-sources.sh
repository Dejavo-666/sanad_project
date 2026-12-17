#!/usr/bin/env bash
# Checks that every web address in a tester sources list answers (projects/<name>/TESTER-SOURCES.md).
#   check-sources.sh <file>    prints one line per address: "OK <code> <address>" or "NOT REACHABLE <code> <address>"
# Runs on GitHub (the tester job and .github/workflows/sources-check.yml). Exit code 1 if any address failed.
set -uo pipefail
[ -f "${1:-}" ] || { echo "Usage: check-sources.sh <file>" >&2; exit 2; }
one() {
  local code
  code="$(curl -sL -o /dev/null -m 20 -A 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' -w '%{http_code}' "$1" 2>/dev/null)"
  # 401/403 from bot protection still means the site is there; a browser opens it.
  case "$code" in 2??|3??|401|403) echo "OK $code $1" ;; *) echo "NOT REACHABLE ${code:-000} $1" ;; esac
}
export -f one
grep -oE 'https://[^ )>`]+' "$1" | sed 's/[.,;]$//' | sort -u | xargs -P 8 -I{} bash -c 'one "$1"' _ {} | sort -k1,1 -s > "${TMPDIR:-/tmp}/sources.$$"
cat "${TMPDIR:-/tmp}/sources.$$"
! grep -q '^NOT REACHABLE' "${TMPDIR:-/tmp}/sources.$$"; code=$?; rm -f "${TMPDIR:-/tmp}/sources.$$"; exit $code
