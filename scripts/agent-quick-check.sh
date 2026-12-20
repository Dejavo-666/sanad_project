#!/usr/bin/env bash
# The remote Gemini agent's quick check (the owner's choice, 20 December 2026): only fast checks run in Antigravity,
# because every step there uses the owner's Google AI quota; GitHub runs every check, browser tests included, for free
# on the pull request ("Agent PR checks").
#   bash scripts/agent-quick-check.sh lessons [field] [--levels 1-2]   lesson checker and academy unit tests
#   bash scripts/agent-quick-check.sh content                         typecheck, lint and unit tests
#   bash scripts/agent-quick-check.sh pictures                        the picture file test and the academy checker
#     (task 64 Part B: tests/unit/academy/pictures.test.ts needs no database; picture-import.test.ts does, so GitHub runs it)
# All end with the change-log check, which compares the committed branch with its run log, so commit first.
# The branch must be named agent/<task> (lessons), agent/<task>-content (content) or agent/pictures-<YYYYMMDD>-<n> (pictures).
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
root="$PWD"; product="projects/sanad/product"; lane="${1:-}"; shift || true
case "$lane" in lessons|content|pictures) ;; *) echo "Usage: bash scripts/agent-quick-check.sh lessons [field] [--levels 1-2] | content | pictures"; exit 2 ;; esac
if [ "$lane" = pictures ]; then
  b="$(git rev-parse --abbrev-ref HEAD 2>/dev/null)"
  [[ "$b" =~ ^agent/pictures-[0-9]{8}-[1-9][0-9]{0,2}$ ]] || { echo "The pictures lane works on a branch named agent/pictures-<YYYYMMDD>-<n>, not \"$b\"."; exit 2; }
fi
failed=""
[ -d "$product/node_modules" ] || { echo "The product's libraries are missing. Run: bash scripts/antigravity-setup.sh --force"; exit 1; }
step() { # name, command...
  local name="$1"; shift
  echo "== $name"
  if ( cd "$product" && "$@" ) > "$root/.quick-check.log" 2>&1; then echo "- $name: passed"
  else
    failed=1
    # The checker prints its FAIL lines before a long review list, so show them first.
    if grep -q '^FAIL' "$root/.quick-check.log"; then echo "- $name: FAILED. Its FAIL lines:"; grep '^FAIL' "$root/.quick-check.log" | head -n 40; fi
    echo "- $name: FAILED. The last lines:"; tail -n 40 "$root/.quick-check.log"
  fi
}
if [ "$lane" = lessons ]; then
  step "lesson checker" npx tsx scripts/academy/check.ts "$@"
  step "academy unit tests" npx vitest run tests/unit/academy
elif [ "$lane" = pictures ]; then
  step "picture file test" npx vitest run tests/unit/academy/pictures.test.ts
  step "lesson and picture checker" npx tsx scripts/academy/check.ts
else
  step "typecheck, lint and unit tests" npm run check
fi
rm -f "$root/.quick-check.log"
# In the agent's fork, Sanad's main is upstream/main (scripts/antigravity-setup.sh adds it); otherwise origin/main.
remote=origin; git remote get-url upstream >/dev/null 2>&1 && remote=upstream
git fetch -q "$remote" main 2>/dev/null || echo "(Could not fetch $remote/main; comparing with the copy this folder already has.)"
echo "== change log"
if node scripts/change-log-check.mjs --base "${AGENT_BASE:-$remote/main}"; then echo "- change log: passed"; else failed=1; echo "- change log: FAILED (see the numbered problems above)"; fi
echo "RESULT: $([ -n "$failed" ] && echo FAILED || echo PASSED)"
[ -z "$failed" ]
