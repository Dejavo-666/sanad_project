#!/usr/bin/env bash
# Refuses commits that carry a personal email address: this repository is public (22 December 2026, after GitHub's own
# merge button put one into a merge commit). Never prints the address, because logs are public too.
#   bash scripts/check-emails.sh <commit> [git rev-list options, e.g. --not --remotes=origin]
# Checks author, committer and the Co-Authored-By and Signed-off-by lines. Exit code 1: a commit was refused.
set -uo pipefail
[ $# -ge 1 ] || { sed -n '4p' "$0"; exit 2; }
ok='^([^@[:space:]]+@users\.noreply\.github\.com|noreply@github\.com|noreply@anthropic\.com|[^@[:space:]]+@localhost|opencode@agent-workflow\.local)$'
list="$(git rev-list "$@")" || { echo "Could not list the commits to check." >&2; exit 2; }
bad=0
while read -r c; do
  [ -n "$c" ] || continue
  mails="$(git log -1 --format='author %ae%ncommitter %ce' "$c"; git log -1 --format=%B "$c" | sed -nE 's/^(co-authored-by|signed-off-by):.*<([^>]*)>.*$/\1 \2/Ip')"
  while read -r who mail; do
    [[ "${mail,,}" =~ $ok ]] || { echo "Commit ${c:0:9}: the $who address is not a noreply address." >&2; bad=1; }
  done <<< "$mails"
done <<< "$list"
[ "$bad" -eq 0 ] || echo "Commit as sanad-bot <sanad-bot@users.noreply.github.com>, and merge with git, not with GitHub's merge button." >&2
exit "$bad"
