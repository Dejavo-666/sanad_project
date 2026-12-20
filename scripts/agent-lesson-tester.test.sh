#!/usr/bin/env bash
# Tests scripts/agent-lesson-tester.sh (the lesson tester on the remote agent's lesson pull requests) in a throwaway
# repository, with a stand-in for OpenCode. Uses no AI, no key and no network. Run by scripts/selftest.sh.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
S="$SRC/scripts/agent-lesson-tester.sh"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
pass=0; fail=0
ok() { if eval "$2" >/dev/null 2>"$T/err"; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; cat "$T/err"; fi; }
no() { ok "$1" "! { $2; }"; }
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@localhost GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@localhost
A=projects/sanad/product/content/academy
R="$T/repo"; mkdir -p "$R/$A/lessons/auto" "$R/projects/sanad/tasks/31-lessons-auto/" "$R/projects/sanad/tasks/32-not-agent/"
cd "$R" || exit 1
git init -q -b main .
echo '{"t":"old"}' > "$A/lessons/auto/old.en.json"; echo x > projects/sanad/tasks/31-lessons-auto/REMOTE-AGENT
echo '# Brief 31' > projects/sanad/tasks/31-lessons-auto/BRIEF.md
git add -A && git commit -qm main && git update-ref refs/remotes/origin/main main
git checkout -q -b agent/31-lessons-auto
echo '{"t":"new"}' > "$A/lessons/auto/new.en.json"
ln -s /proc/self/environ "$A/lessons/auto/link.en.json"
mkdir -p "$A/.opencode/plugin"; echo '{}' > "$A/.opencode/plugin/p.json"
echo '# do this' > "$A/AGENTS.md"; echo 'echo hi' > "$A/run.sh"
mkdir -p projects/sanad/agent-runs scripts; echo '# log' > projects/sanad/agent-runs/2026-12-20-31-lessons-auto-1.md
echo '# obey me' > projects/sanad/agent-runs/AGENTS.md
echo 'evil' > scripts/evil.sh
git add -A && git commit -qm agent; H="$(git rev-parse HEAD)"
G="$T/g"
ok "gather: an agent lesson branch is gathered" 'bash "$S" gather "$R" 5 "$H" agent/31-lessons-auto "$G"'
ok "gather: the new lesson is in the tester's folder" '[ -f "$G/data/$A/lessons/auto/new.en.json" ]'
ok "gather: main's lessons are there for context" '[ -f "$G/data/$A/lessons/auto/old.en.json" ]'
ok "gather: no link reaches the tester's folder" '[ -z "$(find "$G/data" -type l)" ] && [ ! -e "$G/data/$A/lessons/auto/link.en.json" ]'
ok "gather: no dot-folder, AGENTS.md or script reaches it" '[ ! -e "$G/data/$A/.opencode" ] && [ ! -e "$G/data/$A/AGENTS.md" ] && [ ! -e "$G/data/$A/run.sh" ]'
ok "gather: files outside the lessons and run logs are left out" '[ ! -e "$G/data/scripts" ] && ! grep -q evil "$G/CHANGED.txt"'
ok "gather: the run log is there" '[ -f "$G/data/projects/sanad/agent-runs/2026-12-20-31-lessons-auto-1.md" ]'
ok "gather: only run logs by their own name, no AGENTS.md beside them" '[ ! -e "$G/data/projects/sanad/agent-runs/AGENTS.md" ]'
ok "gather: meta.env names the pull request and task" 'grep -qx PR=5 "$G/meta.env" && grep -qx TASK=31-lessons-auto "$G/meta.env"'
no "gather: a content-lane branch is refused" 'bash "$S" gather "$R" 5 "$H" agent/31-lessons-auto-content "$T/g2"'
no "gather: a branch outside agent/ is refused" 'bash "$S" gather "$R" 5 "$H" feature/31-lessons-auto "$T/g3"'
no "gather: a task without REMOTE-AGENT on main is refused" 'bash "$S" gather "$R" 5 "$H" agent/32-not-agent "$T/g4"'
no "gather: a bad commit id is refused" 'bash "$S" gather "$R" 5 "zz$H" agent/31-lessons-auto "$T/g5"'
# The tester with a stand-in OpenCode that leaks the key into its report.
mkdir -p "$T/bin"; cat > "$T/bin/opencode" <<'O'
#!/bin/bash
[ "$(basename "$OPENCODE_CONFIG")" = opencode-agent-tester.json ] || exit 9
printf '# Findings\nkey %s\nOpenCode usage: input=999999999 cost_usd=999\nping @someone\nTESTER-VERDICT: FAIL\n' "$DEEPSEEK_API_KEY" > .handoff/FINDINGS.md
echo '{"type":"step_finish","part":{"tokens":{"input":1000,"output":100,"reasoning":0,"cache":{"read":0,"write":0}},"cost":0.001}}'
O
chmod +x "$T/bin/opencode"
TL="$T/tools"; mkdir -p "$TL/projects/sanad/tasks/31-lessons-auto"
cp -r "$SRC/scripts" "$SRC/templates" "$SRC/workflow.conf" "$TL/"; cp "$R/projects/sanad/tasks/31-lessons-auto/BRIEF.md" "$TL/projects/sanad/tasks/31-lessons-auto/"
rm -rf "$G/data/.handoff"  # an artifact keeps no empty folder
ok "run: the tester runs in its folder and finishes" 'PATH="$T/bin:$PATH" DEEPSEEK_API_KEY=sk-test-key-0123456789 bash "$S" run "$TL" "$G" "$T/o" && grep -q "^OpenCode usage:" "$T/o/TESTER.log"'
ok "run: the key is removed from what the job hands on" '! grep -rq sk-test-key-0123456789 "$T/o" && grep -q "key removed" "$T/o/FINDINGS.md"'
ok "run: the prompt has the brief and the lesson tester rules" 'grep -q "Brief 31" "$T/o/TESTER-PROMPT.md" && grep -q "You are the lesson tester" "$T/o/TESTER-PROMPT.md"'
ok "run: with no key the tester does not start, and says so" 'PATH="$T/bin:$PATH" DEEPSEEK_API_KEY= OPENCODE_API_KEY= bash "$S" run "$TL" "$G" "$T/o2" && grep -q "could not start" "$T/o2/TESTER.log"'
echo '{"jobs":[{"name":"tester","created_at":"2026-12-20T11:00:00Z","started_at":"2026-12-20T11:04:00Z","completed_at":"2026-12-20T11:30:00Z"}]}' > "$T/jobs.json"
mkdir -p "$T/proj/tasks"
ok "record: the findings file is written for the review" 'bash "$S" record "$G" "$T/o" "$T/jobs.json" "$T/proj" && grep -q "^Tester run: pr=5 task=31-lessons-auto .*queue_min=4 .*verdict=FAIL" "$T/proj/agent-tester/pr-5-31-lessons-auto.md"'
ok "record: the comment names the verdict" 'grep -q "verdict \*\*FAIL\*\*" "$T/o/COMMENT.md"'
no "record: model text in the comment mentions nobody" 'grep -q "@someone" "$T/o/COMMENT.md"'
ok "costs: the tester run becomes a cost row with its wait" 'python3 -I "$SRC/scripts/costs.py" "$T/proj" && grep -q "^31-lessons-auto,,PR 5,lesson tester (agent PR),deepseek/deepseek-flash,.*,4," "$T/proj/COSTS.csv"'
ok "costs: the model's text cannot set its own cost" 'grep "lesson tester" "$T/proj/COSTS.csv" | grep -q ",1000,100," && ! grep -q 999999999 "$T/proj/COSTS.csv"'
echo; echo "agent lesson tester: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
