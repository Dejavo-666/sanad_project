#!/usr/bin/env bash
# Tests scripts/change-log-check.mjs in a throwaway git repository. Uses no AI and no network.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
mkdir -p "$T/repo"; cd "$T/repo" || exit 1; OUT="$T/out.txt"
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@localhost GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@localhost
git init -q -b main .
mkdir -p scripts projects/p/tasks/31-lessons/ projects/p/tasks/25-app projects/p/product/content/academy/lessons/auto projects/p/product/src projects/p/agent-runs
cp "$SRC/scripts/change-log-check.mjs" "$SRC/scripts/mistakes-gate.mjs" scripts/
echo brief > projects/p/tasks/31-lessons/BRIEF.md; echo brief > projects/p/tasks/25-app/BRIEF.md
printf '# Content brief\n\n## Files\n\n- `projects/p/product/messages/`\n- `src/text.ts`\n' > projects/p/tasks/25-app/CONTENT-BRIEF.md
printf '# Mistakes\n\n1. Do not hide errors.\n2. Keep examples real.\n' > projects/p/MISTAKES-TO-AVOID.md
echo old > projects/p/product/content/academy/lessons/auto/old.en.json
echo keep > projects/p/product/content/academy/lessons/auto/keep.en.json
echo code > projects/p/product/src/app.ts
printf '| Date | Task | Lane | Branch | Run log | Files |\n|---|---|---|---|---|---|\n' > projects/p/AGENT-RUNS.md
git add -A && git commit -qm start && BASE="$(git rev-parse HEAD)"
pass=0; fail=0
REPORT="I wrote two lessons for level 3 and removed an old draft that the brief replaces. Quick check: RESULT: PASSED."
runlog() { # name lane task rows mistakes
  mkdir -p projects/p/agent-runs
  { printf '# Agent run\n\n- Date: 2026-12-21\n- Task: %s\n- Lane: %s\n- Branch: agent/x\n- Base: %s\n\n## Report\n\n%s\n\n## Files changed\n\n| # | File | Action | What changed | Why |\n|---|---|---|---|---|\n%s\n' "$3" "$2" "$BASE" "$REPORT" "$4"
    [ -z "${5:-}" ] || printf '\n## Mistakes check\n\n| Item | Status | Proof or reason |\n|---|---|---|\n%s\n' "$5"; } > "projects/p/agent-runs/$1.md"
  echo "| 2026-12-21 | $3 | $2 | agent/x | [$1](agent-runs/$1.md) | 2 |" >> projects/p/AGENT-RUNS.md
}
fresh() { git checkout -q -f main && git branch -q -D agent/x 2>/dev/null; git checkout -q -b agent/x; }
L=projects/p/product/content/academy/lessons/auto
lessons_change() { echo new > $L/new.en.json; git rm -q $L/old.en.json; echo more >> $L/keep.en.json; }
ROWS="| 1 | $L/new.en.json | added | A new lesson on brake pads with a quiz | The brief asks for this lesson |
| 2 | $L/old.en.json | deleted | Removed the outdated draft lesson file | The new lesson replaces this draft |
| 3 | $L/keep.en.json | changed | Added a safety note to the first step | Readers must stop before lifting |"
check() { git add -A && git commit -qm run >/dev/null; node scripts/change-log-check.mjs --base main --branch "${1:-agent/x}" > "$OUT" 2>&1; }
expect() { # name, want (pass|fail), grep pattern for fail
  if [ "$2" = pass ]; then if [ "$3" = 0 ]; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; cat "$OUT"; fi
  else if [ "$3" = 1 ] && grep -q -- "$4" "$OUT"; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1 (exit $3)"; cat "$OUT"; fi; fi
}
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; check; expect "a matching lessons run passes" pass $?
fresh; lessons_change; check; expect "a missing run log fails" fail $? "run log is missing"
fresh; lessons_change; runlog r1 lessons 31-lessons "$(sed -n 1,2p <<< "$ROWS")"; check; expect "an unlisted file fails" fail $? "keep.en.json was changed but has no row"
fresh; lessons_change; runlog r1 lessons 31-lessons "$(sed 's/| deleted |/| changed |/' <<< "$ROWS")"; check; expect "a wrong action fails" fail $? 'says "changed", but the branch deleted'
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS
| 4 | $L/ghost.en.json | added | A lesson that is not really here | Listed by mistake in the log |"; check; expect "a listed file that was not changed fails" fail $? "ghost.en.json is listed, but the branch did not change it"
fresh; lessons_change; runlog r1 lessons 31-lessons "$(sed 's/| The brief asks for this lesson |/| ok |/' <<< "$ROWS")"; check; expect "a vague reason fails" fail $? '"Why" for'
fresh; lessons_change; echo x > projects/p/product/src/app.ts; runlog r1 lessons 31-lessons "$ROWS
| 4 | projects/p/product/src/app.ts | changed | Changed the code of the app shell | Needed for the lesson view |"; check; expect "the lessons lane cannot change code" fail $? "the lessons lane changes only"
fresh; lessons_change; echo evil >> scripts/change-log-check.mjs; runlog r1 lessons 31-lessons "$ROWS"; check; expect "a change outside the agent's area fails" fail $? "outside the agent's area"
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; git checkout -q main -- projects/p/AGENT-RUNS.md; check; expect "a missing index row fails" fail $? "does not list this run"
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; check agent/other; expect "a wrong branch name fails" fail $? 'Branch says "agent/x"'
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; check main-copy; expect "a branch outside agent/ fails" fail $? "must start with agent/"
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; runlog r2 lessons 31-lessons "$ROWS"; check; expect "two run logs in one pull request fail" fail $? "adds 2 run logs"
# A second run on main, then an edit of its log.
git checkout -q -f main; mkdir -p projects/p/agent-runs; echo "# old" > projects/p/agent-runs/r0.md; git add -A; git commit -qm r0; BASE="$(git rev-parse HEAD)"
fresh; lessons_change; echo edit >> projects/p/agent-runs/r0.md; runlog r1 lessons 31-lessons "$ROWS"; check; expect "editing an earlier run log fails" fail $? "run logs are never edited"
# Content lane.
C="projects/p/product/messages/en.json"; MC="| M1 | avoided | src/text.ts shows the error message to the user |
| M2 | avoided | messages/en.json has three full example requests |"
content_change() { mkdir -p projects/p/product/messages; echo '{}' > $C; echo 'export const t = 1;' > projects/p/product/src/text.ts; }
CROWS="| 1 | $C | added | English messages for the new screen | The content brief lists these texts |
| 2 | projects/p/product/src/text.ts | added | The help text shown under the form | The content brief asks for it |"
fresh; content_change; runlog r1 content 25-app "$CROWS" "$MC"; check; expect "a matching content run passes" pass $?
fresh; content_change; echo x > projects/p/product/src/app.ts; runlog r1 content 25-app "$CROWS
| 3 | projects/p/product/src/app.ts | changed | Changed the app code to fit text | Text did not fit the layout |"; sed -i '/^## Mistakes/,$d' projects/p/agent-runs/r1.md; printf '\n## Mistakes check\n\n%s\n' "$MC" >> projects/p/agent-runs/r1.md; check; expect "the content lane changes only listed files" fail $? "not listed under"
fresh; content_change; runlog r1 content 25-app "$CROWS"; check; expect "the content lane needs its mistakes check" fail $? "Mistakes check\" section is missing"
fresh; content_change; runlog r1 content 25-app "$CROWS" "$(sed -n 1p <<< "$MC")"; check; expect "an unanswered mistake fails" fail $? "M2: missing"
fresh; content_change; runlog r1 content 31-lessons "$CROWS" "$MC"; check; expect "the content lane needs a content brief" fail $? "needs projects/p/tasks/31-lessons/CONTENT-BRIEF.md"
echo; echo "change-log-check: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
