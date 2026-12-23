#!/usr/bin/env bash
# Tests scripts/merge-gate.sh and merge-union.py with a made-up GitHub (a bare repository and a stand-in "gh"):
#   bash scripts/merge-gate.test.sh           both halves at the same time
#   bash scripts/merge-gate.test.sh lessons   one half (lessons or app)
# No network, no model. The product's own checks are not run here; their result is passed in, as the workflow does.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
if [ $# -eq 0 ]; then
  me="$SRC/scripts/merge-gate.test.sh"; o="$(mktemp)"; bash "$me" app > "$o" 2>&1 & bash "$me" lessons; a=$?
  wait $!; b=$?; cat "$o"; rm -f "$o"; [ $((a + b)) -eq 0 ]; exit
fi
D="$(mktemp -d)"; trap 'rm -rf "$D"' EXIT
pass=0; fail=0
ok() { if eval "$2" >/dev/null 2>"$D/err"; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; tail -n 5 "$D/err" "$D/log" 2>/dev/null; fi; }
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@localhost GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@localhost
export GITHUB_REPOSITORY=own/repo GITHUB_ACTIONS=true GITHUB_RUN_ID=7 GH_STATE="$D/gh"; mkdir -p "$D/bin" "$GH_STATE"
# The stand-in gh: pulls.json and the status files are what GitHub "knows"; posts and starts go to files.
cat > "$D/bin/gh" <<'M'
#!/usr/bin/env bash
S="$GH_STATE"; all="$*"; path=""; jq=""; [ "$1" = api ] || exit 1; shift
while [ $# -gt 0 ]; do case "$1" in -X|-f) shift 2 ;; --jq) jq="$2"; shift 2 ;; *) path="$1"; shift ;; esac; done
case "$path" in
  */dispatches) [ ! -f "$S/no-start" ] || exit 1; echo "$all" >> "$S/starts" ;;
  */comments) echo "$all" >> "$S/posts" ;;
  */pulls\?*) cat "$S/pulls.json" ;;
  */commits/*/statuses*) sha="${path#*/commits/}"; sha="${sha%%/*}"; f="$S/st-$sha.json"; [ -f "$f" ] || echo '[]' > "$f"; jq -r "$jq" "$f" ;;
  */statuses/*) sha="${path##*/}"; f="$S/st-$sha.json"; [ -f "$f" ] || echo '[]' > "$f"
    st="$(sed -n 's/.*-f state=\([a-z]*\).*/\1/p' <<< "$all")"
    jq --arg s "$st" '[{context: "Merge after approval", state: $s, creator: {login: "github-actions[bot]"}}] + .' "$f" > "$f.n" && mv "$f.n" "$f" ;;
  *) echo '[]' ;;
esac
M
chmod +x "$D/bin/gh"; export PATH="$D/bin:$PATH"
posts() { cat "$GH_STATE/posts" 2>/dev/null; }
clear_gh() { rm -f "$GH_STATE/posts" "$GH_STATE/starts"; }

# --- the project on GitHub's main ---
git init -q --bare -b main "$D/o.git"; git clone -q "$D/o.git" "$D/m" 2>/dev/null; cd "$D/m" || exit 1; git checkout -q -b main 2>/dev/null
cp -r "$SRC/scripts" "$SRC/templates" "$SRC/workflow.conf" "$SRC/.gitignore" "$SRC/.github" .
A=projects/demo/product/content/academy; L=projects/demo
mkdir -p $A/lessons/{wood,metal} $L/product/tests/unit $L/agent-runs $L/agent-tester $L/tasks
echo 'STATUS: READY' > $L/ACCOUNTS.md; echo '# Plan' > $L/PLAN.md; printf '# Mistakes\n' > $L/MISTAKES-TO-AVOID.md
printf '# runs\n\n| Date | Task |\n|---|---|\n| d0 | old |\n' > $L/AGENT-RUNS.md
pr() { python3 -I - "$1" "${@:2}" <<'P'
import json, sys
f, ids = sys.argv[1], sys.argv[2:]
open(f, "w").write(json.dumps({"version": 1, "practicals": [{"id": i.split("=")[0], "t": i.split("=")[-1]} for i in ids]}, indent=2) + "\n")
P
}
pr $A/practicals.json a b; echo base > $L/product/app.txt
mk() { mkdir -p $L/tasks/$1; printf '# %s\n\nDepends on: %s\n' "$1" "${2:-none}" > $L/tasks/$1/BRIEF.md; }
for t in 41-wood 43-metal; do mk $t; printf 'm\nreport-only\n' > $L/tasks/$t/SENIOR-TESTER; echo lessons > $L/tasks/$t/REMOTE-AGENT; done
mk 50-app; mk 51-next 50-app; echo m > $L/tasks/51-next/SENIOR-TESTER
echo f > $L/agent-tester/pr-9-41-wood.md; echo f > $L/agent-tester/pr-10-43-metal.md
git add -A; git commit -qm start; git push -q origin HEAD:main; start="$(git rev-parse HEAD)"

# --- two lesson pull requests from the agent's fork, reviewed on top ---
agent() { # task field pr
  git checkout -q --detach "$start"; mkdir -p $A/lessons/$2 $L/agent-runs $L/product/tests/unit; echo "{\"l\":\"$2\"}" > $A/lessons/$2/one.en.json; echo "| d1 | $1 |" >> $L/AGENT-RUNS.md
  pr $A/practicals.json a b "$2-1"; echo log > $L/agent-runs/$1.md; [ -z "${EVIL:-}" ] || eval "$EVIL"
  git add -A; git commit -qm "agent $1"; H="$(git rev-parse HEAD)"
  echo '[{"context":"Agent change log","state":"success","creator":{"login":"github-actions[bot]"}}]' > "$GH_STATE/st-$H.json"
}
pulls() { python3 -I -c '
import json, sys
print(json.dumps([{"number": int(n), "state": "open", "base": {"ref": "main"}, "head": {"ref": "agent/" + t, "sha": s, "repo": {"full_name": o + "/repo", "owner": {"login": o}}}} for n, t, s, o in [a.split(",") for a in sys.argv[1:]]]))' "$@" > "$GH_STATE/pulls.json"; }
approve() { mkdir -p $L/tasks/$1/round-1; printf 'ok\n\n## New mistakes to avoid\n- never do %s again\n\nVERDICT: %s\n' "$1" "${2:-APPROVED}" > $L/tasks/$1/round-1/REVIEW.md; git add -A; git commit -qm review; }
W="bash scripts/wf.sh"
send() { $W approve-lessons demo "$1" > "$D/log" 2>&1; }
job1() { rm -rf "$D/j"; git clone -q "$D/o.git" "$D/j" 2>/dev/null; : > "$D/out"; ( cd "$D/j" && GITHUB_OUTPUT="$D/out" $W merge-pick demo "$@" ) > "$D/log" 2>&1; }
o() { sed -n "s/^$1=//p" "$D/out"; }
job3() { rm -rf "$D/j"; git clone -q "$D/o.git" "$D/j" 2>/dev/null; printf 'x\n\nRESULT: %s\n' "$2" > "$D/pre"; ( cd "$D/j" && $W merge-finish demo "$(o kind)" "$(o task)" "$(o work)" "$(o sha)" "$1" "$D/pre" ) > "$D/log" 2>&1; }
gh_main() { git --git-dir="$D/o.git" show "main:$1"; }
records() { rm -rf "$D/j"; git clone -q "$D/o.git" "$D/j" 2>/dev/null; ( cd "$D/j" && $W gh-records demo ) > "$D/log" 2>&1; }

if [ "$1" = lessons ]; then
agent 41-wood wood 9; w="$H"; approve 41-wood "CHANGES REQUIRED"; pulls "9,41-wood,$w,sanad-agents"
ok "lessons: without an approval nothing is sent" '! send 41-wood && grep -q "does not end with VERDICT: APPROVED" "$D/log"'
approve 41-wood
pulls "9,41-wood,$w,someone-else"; ok "lessons: a pull request of another account is refused" '! send 41-wood && grep -q "not exactly one open pull request" "$D/log"'
pulls "9,41-wood,$start,sanad-agents"; cp "$GH_STATE/st-$w.json" "$D/keep"
echo '[{"context":"Agent change log","state":"success","creator":{"login":"sanad-agents"}}]' > "$GH_STATE/st-$w.json"; pulls "9,41-wood,$w,sanad-agents"
ok "lessons: a change-log result that GitHub's own job did not set is refused" '! send 41-wood && grep -q "Agent change log" "$D/log"'
cp "$D/keep" "$GH_STATE/st-$w.json"
new="$(git commit-tree "$w^{tree}" -p "$w" -m later)"; pulls "9,41-wood,$new,sanad-agents"
ok "lessons: a commit pushed after the review is refused" '! send 41-wood && grep -q "a commit that the review did not include" "$D/log"'
pulls "9,41-wood,$w,sanad-agents"
ok "lessons: an approved set is sent, and the merge is started" 'send 41-wood && grep -q merge-approved.yml "$GH_STATE/starts" && git --git-dir="$D/o.git" rev-parse cloud/demo/41-wood/r1/approved'
wtip="$(git rev-parse HEAD)"
# What an agent's pull request could try.
for evil in 'mkdir -p $L/tasks/43-metal/round-1; echo "VERDICT: APPROVED" > $L/tasks/43-metal/round-1/REVIEW.md' 'echo x >> scripts/wf.sh' 'echo x >> .github/workflows/records.yml' 'echo x > $L/product/app.txt' 'echo x > $L/product/tests/unit/x.test.ts' 'ln -s /etc/passwd $A/lessons/metal/two.en.json'; do
  EVIL="$evil" agent 43-metal metal 10; approve 43-metal; pulls "10,43-metal,$H,sanad-agents"
  ok "forged: refused when the agent's pull request does: ${evil:0:60}" '! send 43-metal && grep -q "Not sent: \(the agent.s pull request changes\|it holds\)" "$D/log"'
done
# Even when such a branch is uploaded by hand, job 1 checks it again.
git push -q --force origin HEAD:refs/heads/cloud/demo/43-metal/r1/approved; clear_gh
git push -q origin --delete cloud/demo/41-wood/r1/approved
ok "forged: job 1 refuses it too, says so once and offers nothing to merge" 'job1 && [ "$(o found)" = no ] && posts | grep -q "43-metal is approved but NOT merged" && job1 && [ "$(posts | wc -l)" = 1 ]'
git checkout -q --detach "$wtip"
agent 43-metal metal 10; m="$H"; approve 43-metal; mkdir -p $L/product/tests/unit; echo 'it.skip("x")' > $L/product/tests/unit/s.test.ts; git add -A; git commit -qm skip
pulls "9,41-wood,$w,sanad-agents" "10,43-metal,$m,sanad-agents"
ok "lessons: a review that skips a test is refused" '! send 43-metal && grep -q "weakens a check" "$D/log"'
git reset -q --hard HEAD^; ok "lessons: the clean second set is sent" 'send 43-metal'
git push -q origin "$wtip:refs/heads/cloud/demo/41-wood/r1/approved"; clear_gh

ok "merge: job 1 combines the first set with main" 'job1 && [ "$(o found) $(o kind) $(o task)" = "yes lessons 41-wood" ]'
before="$(git --git-dir="$D/o.git" rev-parse main)"
ok "merge: failed checks merge nothing and are posted" 'job3 failure FAILED; [ "$(git --git-dir="$D/o.git" rev-parse main)" = "$before" ] && posts | grep -q "41-wood is approved but NOT merged: the full checks"'
clear_gh
ok "merge: a stopped set is passed over, the next one goes on" 'job1 && [ "$(o task)" = 43-metal ]'
ok "merge: it is tried again when asked" 'job1 41-wood && [ "$(o task)" = 41-wood ]'
ok "merge: a checks job without a result merges nothing" 'job3 success FAILED; [ "$(git --git-dir="$D/o.git" rev-parse main)" = "$before" ]'
clear_gh; job1 41-wood
# A pull request whose commits were made again on the cleaned history.
git checkout -q --detach "$wtip"; h2="$(git commit-tree "$w^{tree}" -p "$start" -m "agent again")"
pulls "9,41-wood,$h2,sanad-agents" "10,43-metal,$m,sanad-agents"; cp "$GH_STATE/st-$w.json" "$GH_STATE/st-$h2.json"
ok "rewritten: without the list on main the other commit is refused" '! send 41-wood && grep -q "a commit that the review did not include" "$D/log"'
git clone -q "$D/o.git" "$D/rw" 2>/dev/null; ( cd "$D/rw" && echo "$h2 $w" > $L/REWRITTEN-HEADS && git add -A && git commit -qm list && git push -q origin HEAD:main )
ok "rewritten: with the list it is taken" 'send 41-wood'
pulls "9,41-wood,$w,sanad-agents" "10,43-metal,$m,sanad-agents"; job1 41-wood
ok "merge: passed checks merge it, with its records" 'job3 success PASSED && gh_main $L/tasks/41-wood/state | grep -q "STATUS=\"approved\"" && gh_main $A/lessons/wood/one.en.json && gh_main $L/tasks/41-wood/round-1/MERGE-CHECK.md && gh_main $L/MISTAKES-TO-AVOID.md | grep -q "never do 41-wood again" && git --git-dir="$D/o.git" merge-base --is-ancestor "$w" main'
ok "merge: a merge posts nothing; the status page has it with its time" '[ -z "$(posts)" ] && gh_main $L/STATUS.md | grep -qE "^- \*\*Approved and merged last\*\* \(UTC\): 41-wood \(20[0-9-]+ [0-9:]+\)"'
ok "clash: the second set keeps both rows and both practicals" 'job1 && [ "$(o task)" = 43-metal ] && job3 success PASSED && [ "$(gh_main $L/AGENT-RUNS.md | tail -n 3 | tr "\n" " ")" = "| d0 | old | | d1 | 41-wood | | d1 | 43-metal | " ] && [ "$(gh_main $A/practicals.json | jq -r ".practicals[].id" | tr "\n" " ")" = "a b wood-1 metal-1 " ]'
ok "merge: nothing is left to do" 'job1 && [ "$(o found)" = no ]'

# --- the two files on their own ---
U="python3 -I $SRC/scripts/merge-union.py"; cd "$D" || exit 1
pr b.json a b; pr o.json a b x; pr t.json a b=new y
ok "clash: a changed practical and new ones are combined by id" '$U practicals b.json o.json t.json r.json && [ "$(jq -r ".practicals[]|.id+.t" r.json | tr "\n" " ")" = "aa bnew xx yy " ]'
pr o.json a b=other; rm -f r.json; ok "clash: the same practical changed on both sides is not guessed" '! $U practicals b.json o.json t.json r.json && [ ! -f r.json ]'
printf '# r\n\n| h |\n|---|\n| 1 |\n' > b.md; printf '# r\n\n| h |\n|---|\n| 1 |\n| 2 |\n' > o.md; printf '# r\n\n| h |\n|---|\n| 3 |\n' > t.md
ok "clash: a removed row is refused" '! $U runs b.md o.md t.md r.md && [ ! -f r.md ]'
cd "$D/m" || exit 1
fi

if [ "$1" = app ]; then
# --- an app task ---
git fetch -q origin; git checkout -q -B main origin/main; unset GITHUB_ACTIONS
appwork() { # task text base
  git checkout -q --detach "$3"; echo "$2" > $L/product/$1.txt; [ -z "${4:-}" ] || echo "$4" > $L/product/app.txt; git add -A; git commit -qm work; X="$(git rev-parse HEAD)"
  git push -q --force origin "$X:refs/heads/task/demo/$1" "$X:refs/heads/cloud/demo/$1/r1/work"; git checkout -q main; mkdir -p $L/tasks/$1/round-1
  printf 'STATUS="review"\nROUND=1\nFAILED_REVIEWS=0\nTASK_WORKER="opencode"\nTASK_MODEL="m"\nCOMMIT="%s"\nPID=""\nUPDATED="x"\n' "$(git rev-parse --short "$X")" > $L/tasks/$1/state
  printf 'ok\nRESULT: PASSED\n' > $L/tasks/$1/round-1/PRECHECK.md; printf 'ok\n\nVERDICT: APPROVED\n' > $L/tasks/$1/round-1/REVIEW.md
  git add -A; git commit -qm "$1 approved"; git push -q origin main; }
appwork 50-app one "$(git rev-parse HEAD)"; export GITHUB_ACTIONS=true; clear_gh
ok "app: Records does not merge an approval by itself, it asks for the checks" 'records && ! gh_main $L/product/50-app.txt && gh_main $L/tasks/50-app/round-1/MERGE-GATE | grep -qx STATE=waiting && grep -q merge-approved.yml "$GH_STATE/starts" && gh_main $L/STATUS.md | grep -q "50-app.*approved .* then it merges by itself"'
ok "app: Records asks only once" 'clear_gh; records && ! grep -q merge-approved.yml "$GH_STATE/starts"'
ok "app: failed checks merge nothing and say a fix is due" 'job1 && [ "$(o kind) $(o task)" = "app 50-app" ] && job3 failure FAILED && ! gh_main $L/product/50-app.txt && posts | grep -q "Fix due: demo/50-app round 1 is approved but NOT merged" && gh_main $L/tasks/50-app/round-1/MERGE-CHECK.md'
git fetch -q origin; git checkout -q --detach "$X"; echo fixed > $L/product/50-app.txt; git commit -qam "fix"; git push -q origin HEAD:refs/heads/cloud/demo/50-app/r1/fix; fx="$(git rev-parse HEAD)"
ok "app: the fix becomes round 2 for a lean re-review" 'records; gh_main $L/tasks/50-app/state | grep -qx ROUND=2 && gh_main $L/tasks/50-app/state | grep -q "STATUS=\"review\"" && gh_main $L/tasks/50-app/round-2/BY-REVIEWER'
git checkout -q main; git pull -q --ff-only origin main
printf 'ok\n\nVERDICT: APPROVED\n' > $L/tasks/50-app/round-2/REVIEW.md; git add -A; git commit -qm r2; git push -q origin main; clear_gh; records
job1; git checkout -q main; git pull -q --ff-only origin main; echo other > $L/product/other.txt; git add -A; git commit -qm "main moves"; git push -q origin main; clear_gh
ok "app: when main's product changed meanwhile, the checks run again instead of merging" 'job3 success PASSED && ! gh_main $L/product/50-app.txt && grep -q "inputs\[again\]=50-app" "$GH_STATE/starts"'
# The next app task.
git pull -q --ff-only origin main; unset GITHUB_ACTIONS
ok "next task: not ready without the owner's words" '! $W ready demo 51-next --after 50-app'
ok "next task: made ready before the task it needs is merged" '$W ready demo 51-next --after 50-app --owner "Okay, start them, 21 Dec" && gh_main $L/tasks/51-next/READY-TO-START | grep -q "^OWNER=Okay"'
export GITHUB_ACTIONS=true
ok "next task: it does not start while another app task is not merged" 'records; ! gh_main $L/tasks/51-next/state'
clear_gh
ok "app: passed checks merge it, post nothing, and call Records" 'job1 50-app; job3 success PASSED && [ "$(gh_main $L/product/50-app.txt)" = fixed ] && gh_main $L/tasks/50-app/state | grep -q "STATUS=\"approved\"" && [ -z "$(posts)" ] && grep -q records.yml "$GH_STATE/starts"'
ok "next task: then it starts by itself on GitHub" 'records; gh_main $L/tasks/51-next/state | grep -q "STATUS=\"github\"" && git --git-dir="$D/o.git" rev-parse cloud/demo/51-next/r1/start'
# A brief compared with older code does not start.
git checkout -q main; git pull -q --ff-only origin main; mk 52-late; mk 53-c
echo m > $L/tasks/53-c/SENIOR-TESTER; printf 'CHECKED_AFTER=50-app\nMODEL=m\nOWNER=x\n' > $L/tasks/53-c/READY-TO-START
for t in 51-next 52-late; do printf 'STATUS="approved"\nROUND=1\nUPDATED="2099-01-01 00:00"\n' > $L/tasks/$t/state; done
git add -A; git commit -qm more; git push -q origin main; clear_gh
ok "next task: not started when another app task merged after its brief was checked" 'records; ! gh_main $L/tasks/53-c/state && posts | grep -q "53-c was ready but has NOT started" && gh_main $L/tasks/53-c/START-STOPPED && clear_gh && records && [ -z "$(posts)" ]'
# An overlap with main goes to the fixer, as before.
git checkout -q main; git pull -q --ff-only origin main; mk 54-o; git add -A; git commit -qm o; old="$(git rev-parse HEAD)"; echo mine > $L/product/app.txt; git commit -qam edit; git push -q origin main
unset GITHUB_ACTIONS; appwork 54-o z "$old" theirs; export GITHUB_ACTIONS=true; clear_gh
ok "app: an overlap with main is never merged by the script" 'records; [ "$(gh_main $L/product/app.txt)" = mine ] && gh_main $L/tasks/54-o/state | grep -q "STATUS=\"conflict\"" && posts | grep -q "Fix due"'
fi

# --- the workflow file ---
Y="$SRC/.github/workflows/merge-approved.yml"
ok "workflow: starts only by hand or by script, never on a pull request or a push" 'python3 -c "import yaml; d=yaml.safe_load(open(\"$Y\")); assert list(d[True])==[\"workflow_dispatch\"]; assert d[\"permissions\"]=={}; j=d[\"jobs\"]; assert j[\"checks\"][\"permissions\"]=={\"contents\":\"read\"}; assert \"secrets.\" not in open(\"$Y\").read()"'
echo; echo "$pass passed, $fail failed"; [ "$fail" -eq 0 ]
