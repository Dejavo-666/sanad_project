#!/usr/bin/env bash
# Tests scripts/split-build.sh and what the other scripts do with it, on a made-up project with a local stand-in for
# GitHub (no network, no model): bash scripts/split-build.test.sh
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
pass=0; bad=0
ok() { if eval "$2" >/dev/null 2>"$T/err"; then pass=$((pass + 1)); echo "ok    $1"; else bad=$((bad + 1)); echo "FAIL  $1"; tail -5 "$T/err"; fi; }
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t RETRY_WAIT=0
unset GITHUB_ACTIONS
mkdir -p "$T/bin" "$T/main/projects/demo/tasks/01-a" "$T/main/projects/demo/product"; R="$T/remote.git"; git init -q --bare "$R"
printf '#!/bin/sh\necho "$@" >> "%s/dispatched"\n' "$T" > "$T/bin/gh"; printf '#!/bin/sh\nexit 0\n' > "$T/bin/opencode"; chmod +x "$T/bin/"*
export PATH="$T/bin:$PATH"
cd "$T/main" || exit 1
git init -q -b main; cp -r "$ROOT/scripts" "$ROOT/templates" "$ROOT/.github" "$ROOT/.claude" "$ROOT/workflow.conf" "$ROOT/.gitignore" .
sed -i 's/^MERGE_GATE=.*/MERGE_GATE="no"/; s/^REVIEW_QUEUE_PR=.*/REVIEW_QUEUE_PR=""/' workflow.conf
printf 'one\ntwo\nthree\nfour\nfive\nsix\nseven\n' > projects/demo/product/shared.txt; echo base > projects/demo/product/clash.txt
printf '{"name":"x"}\n' > projects/demo/product/package.json
echo "STATUS: READY" > projects/demo/ACCOUNTS.md; echo "# Plan" > projects/demo/PLAN.md
d=projects/demo/tasks/01-a; printf '# Demo\n\nDepends on: none\n\n## Goal\nWhole goal.\n' > $d/BRIEF.md
echo "role one" > $d/PART-1.md; echo "role two" > $d/PART-2.md; echo "role join" > $d/PART-JOIN.md; echo "role tester" > $d/PART-TESTER.md; echo "role review" > $d/PART-REVIEW.md
echo opencode-go/deepseek-v4.1-flash > $d/SENIOR-TESTER
git add -A; git commit -qm base; git remote add origin "$R"; git push -q origin main
W="bash scripts/wf.sh"; b=cloud/demo/01-a/r1; P=projects/demo/product
has() { git --git-dir="$R" rev-parse -q --verify "refs/heads/$1"; }
at() { git --git-dir="$R" show "$1"; }
no() { ok "$1" "! { $2; }"; }

ok "work starts both builders" '$W work demo 01-a --worker opencode --model opencode-go/deepseek-v4.1-flash --github && has $b-p1/start && has $b-p2/start'
no "the joining builder does not start yet" 'has $b/start'
ok "the task waits on GitHub as one round" 'grep -q "STATUS=\"github\"" $d/state && grep -qx "ROUND=1" $d/state'
ok "each builder gets the brief and only its own role" 'at $b-p1/start:.handoff/PROMPT.md > "$T/p1"; grep -q "BUILDER 1 OF 2" "$T/p1" && grep -q "role one" "$T/p1" && ! grep -q "role two" "$T/p1" && grep -q "Whole goal" "$T/p1" && at $b-p2/start:.handoff/PROMPT.md | grep -q "role two"'
ok "a part has no tester; the joined round has one" 'at $b-p1/start:.handoff/job.env > "$T/e"; grep -qx PART=1 "$T/e" && ! grep -q "^TESTER" "$T/e" && at $b-p1/start:.handoff/PART-JOIN.env | grep -qx TESTER=opencode-go/deepseek-v4.1-flash'

# Plays a builder's job on GitHub: the worker job's output, then the publish job's "next".
builder() { # branch, finished (true/false), shell commands in the product folder, [RESTARTS]
  local w="$T/run"; rm -rf "$w"; mkdir -p "$w/in/worker"
  git clone -q --depth 14 --branch "$1" "file://$R" "$w/wt" 2>/dev/null
  ( cd "$w/wt" && { [ -z "${4:-}" ] || { sed -i "s/^RESTARTS=.*//" .handoff/job.env; echo "RESTARTS=$4" >> .handoff/job.env; git commit -qam r; }; }
    s="$(git rev-parse HEAD)"; git checkout -q --detach "$(git log --format=%H --diff-filter=A -1 -- .handoff/job.env)^"
    ( cd $P && eval "$3" ); git add -A $P; git commit -qm work --allow-empty; git rev-parse HEAD > ../in/worker/WORK; git checkout -q "$s" )
  echo "$2" > "$w/in/worker/FINISHED"; echo "report of $1" > "$w/in/worker/REPORT.md"; echo "log of $1" > "$w/in/worker/LOGBOOK.md"; echo "| M1 | $1 |" > "$w/in/worker/MISTAKES-CHECK.md"
  echo "Worker: opencode  Model: m/x  Started on GitHub: 2026-12-22 10:00 UTC" > "$w/in/worker/RUN.log"
  ( cd "$w/wt" && bash "$ROOT/scripts/github-round.sh" next "$w/wt" "$w/in" 2>>"$T/next.log" )
}
ok "a stopped builder is restarted on its own branch" '[ "$(builder $b-p1/start false "echo half > one.txt")" = continued ] && has $b-p1-a1/start && at $b-p1-a1/start:.handoff/job.env | grep -qx PART=1 && at $b-p1-a1/start:$P/one.txt && at $b-p1-a1/start:.handoff/PART-JOIN.env && grep -q "ref $b-p1-a1/start" "$T/dispatched"'
ok "the first builder to finish waits for the other" '[ "$(builder $b-p1-a1/start true "echo done > one.txt; sed -i s/one/ONE/ shared.txt; echo first > clash.txt")" = continued ] && has $b-p1/done && ! has $b/start'
ok "the last one starts the joining builder" '[ "$(builder $b-p2/start true "echo done > two.txt; sed -i s/seven/SEVEN/ shared.txt; echo second > clash.txt")" = continued ] && has $b/start && grep -q "ref $b/start" "$T/dispatched"'
ok "both parts are in the joined work" 'at $b/start:$P/one.txt && at $b/start:$P/two.txt && at $b/start:$P/shared.txt | grep -q ONE && at $b/start:$P/shared.txt | grep -q SEVEN'
at $b/start:.handoff/PROMPT.md > "$T/join"
ok "the joining builder gets its role, the clash and the brief" 'grep -q "JOINING BUILDER" "$T/join" && grep -q "role join" "$T/join" && ! grep -q "role one" "$T/join" && grep -A3 "parts clash" "$T/join" | grep -q . && grep -qx -- "- $P/clash.txt" "$T/join" && grep -qx -- "- $P/shared.txt" "$T/join" && grep -q "Whole goal" "$T/join"'
ok "the clash is marked in the file" 'at $b/start:$P/clash.txt | grep -q "^<<<<<<<"'
ok "it gets the builders' reports, and the tester comes after it" 'at $b/start:.handoff/PART-2-REPORT.md | grep -q p2 && at $b/start:.handoff/PART-1-LOGBOOK.md && at $b/start:.handoff/job.env > "$T/e" && grep -qx JOIN=yes "$T/e" && grep -q "^TESTER=opencode" "$T/e" && ! grep -q "^PART=" "$T/e" && grep -qx TESTER_FIX=yes "$T/e"'
ok "the joined work is one commit on the round's base" '[ "$(git --git-dir="$R" rev-parse $b/start~2)" = "$(git --git-dir="$R" rev-parse $b-p1/start~1)" ] && at $b/start:.handoff/job.env | grep -qx "GUARD_BASE=$(git --git-dir="$R" rev-parse $b/start~2)"'
s="$(git --git-dir="$R" rev-parse $b/start)"
ok "two builders ending at once start only one joining builder" '[ "$(builder $b-p2/start true "echo again > two.txt")" = continued ] && [ "$(git --git-dir="$R" rev-parse $b/start)" = "$s" ]'

# The joining builder's own job: clash markers left in a file stop the round before the tester.
joinjob() { # shell commands of the worker
  local w="$T/jj"; rm -rf "$w"; mkdir -p "$w/tools/scripts/workers"; cp "$ROOT"/scripts/*.sh "$ROOT"/scripts/*.mjs "$w/tools/scripts/"
  git clone -q --branch $b/start "$R" "$w/wt" 2>/dev/null; sed -i 's/^CHECKS=.*/CHECKS=no/' "$w/wt/.handoff/job.env"; git -C "$w/wt" commit -qa --amend -m start
  printf '#!/bin/bash\necho r > .handoff/REPORT.md; echo l > .handoff/LOGBOOK.md\n%s\n' "$1" > "$w/tools/scripts/workers/opencode.sh"
  OPENCODE_API_KEY=test bash "$ROOT/scripts/github-round.sh" worker "$w/tools" "$w/wt" "$w/out"; }
ok "clash markers left behind: not finished" 'joinjob "true"; grep -qx false "$T/jj/out/FINISHED" && grep -q "clash.txt" "$T/jj/out/RUN.log"'
ok "clash solved: finished" 'joinjob "echo both > $P/clash.txt"; grep -qx true "$T/jj/out/FINISHED"'
# The tester on the joined work sees the files of both builders and its own role.
testjob() { local w="$T/jj"; mkdir -p "$w/tools/templates"; cp "$ROOT"/templates/* "$w/tools/templates/"; printf '#!/bin/bash\necho f > .handoff/FINDINGS.md\n' > "$w/tools/scripts/workers/opencode.sh"
  git clone -q --branch $b/start "$R" "$w/wt2" 2>/dev/null; sed -i 's/^TESTER_CHECKS=.*/TESTER_CHECKS=no/' "$w/wt2/.handoff/job.env"; git -C "$w/wt2" commit -qa --amend -m start
  RUNNER_TEMP="$T" OPENCODE_API_KEY=test bash "$ROOT/scripts/github-round.sh" tester "$w/tools" "$w/wt2" "$w/out" "$w/tout"; }
ok "the tester is told to test the whole, with both builders' files" 'testjob; f="$T/jj/tout/TESTER-PROMPT.md"; grep -q "YOU TEST THE WHOLE TASK" "$f" && grep -q "role tester" "$f" && sed -n "/^# FILES THE WORKER CHANGED/,/^---/p" "$f" > "$T/f" && grep -q one.txt "$T/f" && grep -q two.txt "$T/f"'

# The publish job's own step, taken from the workflow file.
publish() { python3 - "$ROOT/.github/workflows/opencode-round.yml" > "$T/publish.sh" <<'PY'
import sys, yaml
for s in yaml.safe_load(open(sys.argv[1]))["jobs"]["publish"]["steps"]:
    if s.get("name", "").startswith("Push the result"): print(s["run"].replace("${{ needs.worker.outputs.finished }}", "true").replace("${{ needs.checks.result }}", "success").replace("${{ needs.worker.outputs.tester }}", ""))
PY
  local w="$T/pub"; rm -rf "$w"; mkdir -p "$w/in/checks"; git clone -q --branch $b/start "$R" "$w/wt" 2>/dev/null; cp -r "$T/jj/out" "$w/in/worker"
  printf -- '- `npm run test`: passed\nRESULT: PASSED\n' > "$w/in/checks/PRECHECK.md"
  ( cd "$w" && GITHUB_SHA="$(git -C wt rev-parse HEAD)" GITHUB_REF_NAME=$b/start RUNNER_TEMP="$w" bash -e "$T/publish.sh" ); }
if python3 -c 'import yaml' 2>/dev/null; then
  ok "publish: one result, with every report" 'joinjob "echo both > $P/clash.txt"; publish && at $b/result:.github-round/REPORT.md | grep -q "# Builder 2"'
  ok "collect brings the whole round back for one review" '$W collect demo 01-a && grep -q "STATUS=\"review\"" $d/state && grep -q "# Builder 1" $d/round-1/LOGBOOK.md && test -f .wt/demo-01-a/$P/one.txt'
  ok "the review request says it was built in parts" 'bash scripts/cloud-review.sh send demo 01-a > "$T/rr" && grep -q "BUILT IN PARTS" "$T/rr" && grep -q "PART-REVIEW.md" "$T/rr"'
else echo "skip  publish and collect (no PyYAML here)"; fi

# A builder that stops for good (a usage limit): the other one's work is kept, and the next round goes on from there.
mkdir -p projects/demo/tasks/02-b; cp $d/{BRIEF.md,PART-*.md,SENIOR-TESTER} projects/demo/tasks/02-b/; git add -A; git commit -qm b
d=projects/demo/tasks/02-b; b=cloud/demo/02-b/r1; $W work demo 02-b --worker opencode --model opencode-go/deepseek-v4.1-flash --github >/dev/null 2>&1
ok "a stopped builder does not end the round while the other works" '[ "$(builder $b-p1/start false "echo half > one.txt" 3)" = continued ] && ! has $b/result'
ok "then the round ends as failed" '[ "$(builder $b-p2/start true "echo done > two.txt")" = stopped ] && has $b/result && ! has $b/start && at $b/result:.github-round/RUN.log | grep -q "SPLIT: builder 1 of 2 stopped"'
no "collect reports the failed round" '$W collect demo 02-b'
echo later > projects/demo/product/other.txt; git add -A; git commit -qm "main moved on"
c=cloud/demo/02-b/r2; $W work demo 02-b --github >/dev/null 2>&1
ok "next round: the finished part is kept, only the other builder starts" 'has $c-p2/done && has $c-p1/start && ! has $c-p2/start && ! has $c/start'
ok "it goes on from its half-done files, on the newest code" 'at $c-p1/start:$P/one.txt | grep -qx half && at $c-p1/start:$P/other.txt && at $c-p1/start:.handoff/PROMPT.md | grep -q "earlier run of your part stopped"'
ok "when it finishes, the parts are joined" '[ "$(builder $c-p1/start true "echo done > one.txt")" = continued ] && at $c/start:$P/one.txt | grep -qx done && at $c/start:$P/two.txt && at $c/start:$P/other.txt'
# The joining builder stops for good: the next round starts at the joining, from its files.
j="$T/j"; git clone -q --branch $c/start "$R" "$j" 2>/dev/null
( cd "$j" && base="$(git rev-parse HEAD~2)" && git checkout -q --detach HEAD~1 && echo half > $P/joined.txt && git add -A && w="$(git commit-tree "$(git write-tree)" -p "$base" -m w)" &&
  mkdir -p .github-round && echo 1 > .github-round/EXIT && echo log > .github-round/RUN.log && git add -f .github-round && git push -q origin "$(git commit-tree "$(git write-tree)" -p "$w" -m res):refs/heads/$c/result" )
$W collect demo 02-b >/dev/null 2>&1; e=cloud/demo/02-b/r3; $W work demo 02-b --github >/dev/null 2>&1
ok "joining builder stopped: no builder runs again, the joining goes on" '! has $e-p1/start && ! has $e-p2/start && at $e/start:$P/joined.txt | grep -qx half && at $e/start:$P/one.txt && at $e/start:.handoff/PROMPT.md | grep -q "earlier joining run stopped"'

# Every other task is built by one builder, as before.
mkdir -p projects/demo/tasks/03-c; cp $d/{BRIEF.md,SENIOR-TESTER} projects/demo/tasks/03-c/; git add -A; git commit -qm c
$W work demo 03-c --worker opencode --model opencode-go/deepseek-v4.1-flash --github >/dev/null 2>&1
ok "a task without role files runs as before" 'has cloud/demo/03-c/r1/start && ! has cloud/demo/03-c/r1-p1/start && ! at cloud/demo/03-c/r1/start:.handoff/PROMPT.md | grep -q "part:begin" && ! at cloud/demo/03-c/r1/start:.handoff/job.env | grep -qE "^(PART|JOIN|GUARD_BASE)="'
echo "$pass passed, $bad failed"; [ "$bad" = 0 ]
