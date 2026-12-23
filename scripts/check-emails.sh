#!/usr/bin/env bash
# Refuses commits that carry a personal email address: this repository is public (22 December 2026, after GitHub's own
# merge button put one into a merge commit). Never prints the address, because logs are public too.
#   bash scripts/check-emails.sh <commit>        checks that commit and its whole history (takes under a second)
# The whole history, because the address was removed from it on 23 December 2026: a copy from before that day would bring
# it back with an ordinary push. If yours is such a copy, clone afresh and never push the old one.
# Checks author, committer and the Co-Authored-By and Signed-off-by lines. Exit code 1: a commit was refused.
set -uo pipefail
[ $# -ge 1 ] || { sed -n '4p' "$0"; exit 2; }
git log --format='%x01%h%nauthor %ae%ncommitter %ce%n%B' "$@" | awk '
  function check(who, mail) {
    if (tolower(mail) !~ /^([^@ \t]+@users\.noreply\.github\.com|noreply@github\.com|noreply@anthropic\.com|[^@ \t]+@localhost|opencode@agent-workflow\.local)$/) {
      print "Commit " c ": the " who " address is not a noreply address."; bad = 1 } }
  /^\001/ { c = substr($0, 2); n = NR; next }
  NR <= n + 2 { check($1, $2); next }
  tolower($0) ~ /^(co-authored-by|signed-off-by):.*<[^>]*>/ { m = $0; sub(/^[^<]*</, "", m); sub(/>.*$/, "", m); w = $1; sub(/:$/, "", w); check(tolower(w), m) }
  END { exit bad }' >&2
s=("${PIPESTATUS[@]}")
[ "${s[0]}" -eq 0 ] || { echo "Could not list the commits to check." >&2; exit 2; }
[ "${s[1]}" -eq 0 ] || { echo "Commit as sanad-bot <sanad-bot@users.noreply.github.com>, and merge with git, not with GitHub's merge button. If the commit is not yours, this copy is from before 23 December 2026: clone afresh, never push it." >&2; exit 1; }
