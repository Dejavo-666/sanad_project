#!/usr/bin/env bash
# Tests scripts/change-log-check.mjs in a throwaway git repository. Uses no AI and no network.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
mkdir -p "$T/repo"; cd "$T/repo" || exit 1; OUT="$T/out.txt"
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@localhost GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@localhost
git init -q -b main .
mkdir -p scripts projects/p/tasks/31-lessons projects/p/tasks/25-app projects/q/tasks/31-lessons projects/p/product/content/academy/lessons/auto projects/p/product/src
cp "$SRC/scripts/change-log-check.mjs" "$SRC/scripts/change-log-pictures.mjs" "$SRC/scripts/mistakes-gate.mjs" scripts/
echo brief > projects/p/tasks/31-lessons/BRIEF.md; echo brief > projects/p/tasks/25-app/BRIEF.md; echo brief > projects/q/tasks/31-lessons/BRIEF.md
printf '# Content brief\n\n## Files\n\n- `projects/p/product/messages/`\n- `src/text.ts`\n- `../../../scripts/`\n' > projects/p/tasks/25-app/CONTENT-BRIEF.md
printf '# Mistakes\n\n1. Do not hide errors.\n2. Keep examples real.\n' > projects/p/MISTAKES-TO-AVOID.md
L=projects/p/product/content/academy/lessons/auto
echo old > $L/old.en.json; echo keep > $L/keep.en.json; echo code > projects/p/product/src/app.ts
printf '| Date | Task | Lane | Branch | Run log | Files |\n|---|---|---|---|---|---|\n| 2026-12-01 | 31-lessons | lessons | agent/31-lessons | [r0](agent-runs/r0.md) | 1 |\n' > projects/p/AGENT-RUNS.md
mkdir -p projects/p/agent-runs; echo "# old run" > projects/p/agent-runs/r0.md
# The pictures lane (task 64 Part B): lesson l1 has 4 picture slots. image:1 has a picture that matches; steps:2:0 has a
# stale one (its brief changed); steps:2:1 is a redo (tries 1); steps:2:2 is empty; steps:2:3 is a redo left to the owner (tries 2).
hash() { node --input-type=module -e "import { briefHash } from './scripts/change-log-pictures.mjs'; console.log(briefHash(process.argv[1]))" "$1"; }
PIC=projects/p/product/content/academy/pictures; PL=$PIC/auto/l1
printf '{"blocks":[{"type":"text"},{"type":"image","picture":{"brief":"A  wrench on a bench ","alt":"Wrench"}},{"type":"steps","items":["a","b","c","d"],"pictures":[{"step":0,"picture":{"brief":"Step zero now","alt":"a"}},{"step":1,"picture":{"brief":"Step one","alt":"b"}},{"step":2,"picture":{"brief":"Step two","alt":"c"}},{"step":3,"picture":{"brief":"Step three","alt":"d"}}]}]}\n' > $L/l1.en.json
mkdir -p $PL; echo img1 > $PL/image-1.webp; echo old0 > $PL/steps-2-0.webp; echo '# pictures' > $PIC/README.md
pentry() { printf '{"slot":"%s","file":"%s","brief":"%s","credit":"ai_illustration","made":"2026-12-20","maker":"%s"}' "$1" "$(tr : - <<< "$1").webp" "$2" "${3:-gemini-antigravity}"; }
pmanifest() { local IFS=,; printf '{"lesson":"l1","pictures":[%s]}\n' "$*" > $PL/pictures.json; }
E1="$(pentry image:1 "$(hash 'A wrench on a bench')")"; E0="$(pentry steps:2:0 "$(hash 'Step zero')")"
pmanifest "$E1" "$E0"
R1='{"lesson":"l1","slot":"steps:2:1","brief":"'"$(hash 'Step one')"'","reason":"The hand had six fingers.","rejected":"2026-12-20","tries":1}'
R2='{"lesson":"l1","slot":"steps:2:3","brief":"'"$(hash 'Step three')"'","reason":"Wrong pipe again.","rejected":"2026-12-20","tries":2}'
printf '[%s,%s]\n' "$R1" "$R2" > $PIC/REDO.json
git add -A && git commit -qm start && BASE="$(git rev-parse HEAD)"
pass=0; fail=0; BR=agent/31-lessons
REPORT="I wrote two lessons for level 3 and removed an old draft that the brief replaces. Quick check: RESULT: PASSED."
runlog() { # name lane task rows [mistakes] [project]
  local pr="${6:-p}"; mkdir -p "projects/$pr/agent-runs"
  { printf '# Agent run\n\n- Date: 2026-12-21\n- Task: %s\n- Lane: %s\n- Branch: %s\n- Base: %s\n\n## Report\n\n%s\n\n## Files changed\n\n| # | File | Action | What changed | Why |\n|---|---|---|---|---|\n%s\n' "$3" "$2" "$BR" "$BASE" "$REPORT" "$4"
    [ -z "${5:-}" ] || printf '\n## Mistakes check\n\n| Item | Status | Proof or reason |\n|---|---|---|\n%s\n' "$5"; } > "projects/$pr/agent-runs/$1.md"
  echo "| 2026-12-21 | $3 | $2 | $BR | [$1](agent-runs/$1.md) | 2 |" >> projects/p/AGENT-RUNS.md
}
fresh() { BR="${1:-agent/31-lessons}"; git checkout -q -f main && git clean -qfd && { git branch -q -D "$BR" 2>/dev/null; true; }; git checkout -q -b "$BR"; }
lessons_change() { echo new > $L/new.en.json; git rm -q $L/old.en.json; echo more >> $L/keep.en.json; }
ROWS="| 1 | $L/new.en.json | added | A new lesson on brake pads with a quiz | The brief asks for this lesson |
| 2 | $L/old.en.json | deleted | Removed the outdated draft lesson file | The new lesson replaces this draft |
| 3 | $L/keep.en.json | changed | Added a safety note to the first step | Readers must stop before lifting |"
check() { git add -A && git commit -qm run >/dev/null; node scripts/change-log-check.mjs --base main --project p --branch "${1:-$BR}" > "$OUT" 2>&1; }
expect() { # name, want (pass|fail), exit code, grep pattern for fail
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
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; sed -i '/r0.md/d' projects/p/AGENT-RUNS.md; check; expect "removing an earlier index row fails" fail $? "earlier line(s) removed"
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; check agent/31-other; expect "a branch with no such task fails" fail $? 'has no projects/p/tasks/31-other/BRIEF.md'
fresh main-copy; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; check; expect "a branch outside agent/ fails" fail $? "must be agent/<task>"
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS"; runlog r2 lessons 31-lessons "$ROWS"; check; expect "two run logs in one pull request fail" fail $? "adds 2 run logs"
fresh; lessons_change; echo edit >> projects/p/agent-runs/r0.md; runlog r1 lessons 31-lessons "$ROWS"; check; expect "editing an earlier run log fails" fail $? "run logs are never edited"
fresh; lessons_change; runlog r1 content 31-lessons "$ROWS"; check; expect "a lane that the branch name does not give fails" fail $? 'Lane says "content"'
fresh; lessons_change; runlog r1 lessons 31-lessons "$ROWS" "" q; check; expect "a run log of another project is not this project's" fail $? "run log is missing"
A="$L/صيانة.ar.json"
fresh; echo new > "$A"; runlog r1 lessons 31-lessons "| 1 | $A | added | A new Arabic lesson on brake upkeep | The brief asks for the Arabic version |"; check; expect "an Arabic file name passes" pass $?
fresh; ln -s ../../../../../../scripts $L/link; runlog r1 lessons 31-lessons "| 1 | $L/link | added | A link to the scripts folder of the repo | Testing whether links are refused |"; check; expect "a symbolic link fails" fail $? "a link or submodule"
# Content lane.
C="projects/p/product/messages/en.json"; MC="| M1 | avoided | src/text.ts shows the error message to the user |
| M2 | avoided | messages/en.json has three full example requests |"
content_change() { mkdir -p projects/p/product/messages; echo '{}' > $C; echo 'export const t = 1;' > projects/p/product/src/text.ts; }
CROWS="| 1 | $C | added | English messages for the new screen | The content brief lists these texts |
| 2 | projects/p/product/src/text.ts | added | The help text shown under the form | The content brief asks for it |"
fresh agent/25-app-content; content_change; runlog r1 content 25-app "$CROWS" "$MC"; check; expect "a matching content run passes" pass $?
fresh agent/25-app-content; content_change; echo x > projects/p/product/src/app.ts; runlog r1 content 25-app "$CROWS
| 3 | projects/p/product/src/app.ts | changed | Changed the app code to fit text | Text did not fit the layout |" "$MC"; check; expect "the content lane changes only listed files" fail $? "not listed under"
fresh agent/25-app-content; content_change; echo x > scripts/other.sh; runlog r1 content 25-app "$CROWS" "$MC"; check; expect "a content brief entry with .. allows nothing outside" fail $? "outside the agent's area"
fresh agent/25-app-content; content_change; printf '# Content brief\n\n## Files\n\n- `package.json`\n' > projects/p/tasks/25-app/CONTENT-BRIEF.md; echo '{"scripts":{"test":"true"}}' > projects/p/product/package.json
runlog r1 content 25-app "$CROWS
| 3 | projects/p/product/package.json | added | The test command now does nothing at all | The branch rewrote its own content brief |" "$MC"; check; expect "the content brief is read from main, not the branch" fail $? "package.json: not listed under"
fresh agent/25-app-content; content_change; runlog r1 content 25-app "$CROWS"; check; expect "the content lane needs its mistakes check" fail $? "Mistakes check\" section is missing"
fresh agent/25-app-content; content_change; runlog r1 content 25-app "$CROWS" "$(sed -n 1p <<< "$MC")"; check; expect "an unanswered mistake fails" fail $? "M2: missing"
fresh agent/31-lessons-content; content_change; runlog r1 content 31-lessons "$CROWS" "$MC"; check; expect "the content lane needs a content brief" fail $? "needs projects/p/tasks/31-lessons/CONTENT-BRIEF.md on main"
fresh agent/25-app-content; content_change; runlog r1 content 25-app "$CROWS" "$MC"; check "agent/../p/product/evil-content"; expect "a task name with .. is refused" fail $? "must be agent/<task>"
# Pictures lane.
PB=agent/pictures-20261221-1
picrun() { # made, rows, [log name], [usage: yes|no]
  local name="${3:-2026-12-21-pictures-1}"
  { printf '# Agent run\n\n- Date: 2026-12-21\n- Task: pictures\n- Lane: pictures\n- Branch: %s\n- Base: %s\n\n## Report\n\n%s\n\n' "$BR" "$BASE" "$REPORT"
    [ "${4:-yes}" = no ] || printf '## Usage\n\n- started: 2026-12-21 06:02\n- ended: 2026-12-21 06:50\n- lane: pictures\n- pictures made: %s\n- quota: not visible (read Antigravity Settings > Models)\n\n' "$1"
    printf '## Files changed\n\n| # | File | Action | What changed | Why |\n|---|---|---|---|---|\n%s\n' "$2"; } > "projects/p/agent-runs/$name.md"
  echo "| 2026-12-21 | pictures | pictures | $BR | [$name](agent-runs/$name.md) | 2 |" >> projects/p/AGENT-RUNS.md
}
prow() { echo "| $1 | $2 | $3 | Picture for the slot as the queue gave it | The queue listed this empty slot |"; }
MROW="$(prow 9 $PL/pictures.json changed)"
E2="$(pentry steps:2:2 "$(hash 'Step two')")"; E2b="$(pentry steps:2:1 "$(hash 'Step one')")"
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$E2"; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)
$MROW"; check; expect "pictures: a new picture for an empty slot passes" pass $?
fresh $PB; echo new1 > $PL/steps-2-1.webp; pmanifest "$E1" "$E0" "$E2b"; printf '[%s]\n' "$R2" > $PIC/REDO.json; picrun 1 "$(prow 1 $PL/steps-2-1.webp added)
$MROW
$(prow 3 $PIC/REDO.json changed)"; check; expect "pictures: a redo with its REDO.json entry removed passes" pass $?
fresh $PB; echo new1 > $PL/steps-2-1.webp; pmanifest "$E1" "$E0" "$E2b"; picrun 1 "$(prow 1 $PL/steps-2-1.webp added)
$MROW"; check; expect "pictures: a redo that keeps its REDO.json entry fails" fail $? "remove its entry from REDO.json"
fresh $PB; printf '[%s]\n' "$R2" > $PIC/REDO.json; picrun 0 "$(prow 1 $PIC/REDO.json changed)"; check; expect "pictures: removing a redo with no new picture fails" fail $? "made no picture for that slot"
fresh $PB; git rm -q $PL/steps-2-0.webp; pmanifest "$E1"; picrun 0 "$(prow 1 $PL/steps-2-0.webp deleted)
$MROW"; check; expect "pictures: deleting a stale picture passes" pass $?
fresh $PB; git rm -q $PL/image-1.webp; pmanifest "$E0"; picrun 0 "$(prow 1 $PL/image-1.webp deleted)
$MROW"; check; expect "pictures: deleting a picture that still matches fails" fail $? "still matches its slot"
fresh $PB; git rm -q $PL/image-1.webp; picrun 0 "$(prow 1 $PL/image-1.webp deleted)"; check; expect "pictures: deleting a picture file but keeping its entry fails" fail $? "only a stale picture may be deleted"
fresh $PB; pmanifest "$(sed 's/2026-12-20/2026-12-21/' <<< "$E1")" "$E0"; picrun 0 "$MROW"; check; expect "pictures: changing an existing entry fails" fail $? "existing entry for image:1 was changed"
fresh $PB; echo other > $PL/image-1.webp; picrun 0 "$(prow 1 $PL/image-1.webp changed)"; check; expect "pictures: replacing a picture REDO.json does not list fails" fail $? "REDO.json does not list its slot"
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$E2"; echo more >> $L/keep.en.json; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)
$MROW
$(prow 3 $L/keep.en.json changed)"; check; expect "pictures: a lesson file fails" fail $? "the pictures lane changes only"
fresh $PB; printf '[%s,%s,%s]\n' "$R1" "$R2" "$(sed 's/steps:2:1/image:1/' <<< "$R1")" > $PIC/REDO.json; picrun 0 "$(prow 1 $PIC/REDO.json changed)"; check; expect "pictures: adding a REDO.json entry fails" fail $? "was added or edited"
fresh $PB; printf '[%s]\n' "$R1" > $PIC/REDO.json; picrun 0 "$(prow 1 $PIC/REDO.json changed)"; check; expect "pictures: removing a tries-2 redo fails" fail $? "it is the owner's to redo"
fresh $PB; echo x >> $PIC/README.md; picrun 0 "$(prow 1 $PIC/README.md changed)"; check; expect "pictures: the folder's README fails" fail $? "adds only <field>/<lesson>/pictures.json"
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$E2"; picrun 2 "$(prow 1 $PL/steps-2-2.webp added)
$MROW"; check; expect "pictures: a wrong count of pictures made fails" fail $? "says 2 picture(s) made, but the branch adds or replaces 1"
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$E2"; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)
$MROW" "" no; check; expect "pictures: a run log with no Usage part fails" fail $? '"## Usage" part is missing'
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$E2"; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)
$MROW" 2026-12-21-pictures-7; check; expect "pictures: a run log named after another run fails" fail $? "is named 2026-12-21-pictures-1.md"
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$(pentry steps:2:2 "$(hash 'Step two')" someone)"; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)
$MROW"; check; expect "pictures: a new entry by another maker fails" fail $? '"maker": "gemini-antigravity"'
fresh $PB; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0"; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)"; check; expect "pictures: a picture with no manifest entry fails" fail $? "no new entry in pictures.json names it"
fresh $PB; pmanifest "$E1" "$E0" "$E2"; picrun 0 "$MROW"; check; expect "pictures: a new entry with no picture file fails" fail $? "adds or replaces no picture file steps-2-2.webp"
E3="$(pentry steps:2:3 "$(hash 'Step three')")"
fresh $PB; echo new3 > $PL/steps-2-3.webp; pmanifest "$E1" "$E0" "$E3"; picrun 1 "$(prow 1 $PL/steps-2-3.webp added)
$MROW"; check; expect "pictures: a picture for a tries-2 slot fails" fail $? "that slot is the owner's to redo"
fresh agent/pictures-1221-1; echo new2 > $PL/steps-2-2.webp; pmanifest "$E1" "$E0" "$E2"; picrun 1 "$(prow 1 $PL/steps-2-2.webp added)
$MROW"; check; expect "pictures: a branch without its date fails" fail $? "must be agent/<task>"
git checkout -q -f main
echo; echo "change-log-check: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
