#!/usr/bin/env bash
# Tests the Agent PR opener's watching (owner's ask of 20 Dec 2026, "Check the opener": GitHub skipped most timed runs,
# so a finished lesson branch waited 2 hours for its pull request). GitHub's API is replaced by a stand-in, and
# waiting by a clock that jumps forward, so the test uses no network and takes about a second:
#   - a branch that is claimed when the run starts gets its pull request in the same run, once it is finished;
#   - a branch whose claim is stale (newest commit older than 6 hours) is not watched;
#   - a branch still being written when the watch time runs out makes the opener start itself again, one round
#     further, and no more after the last round;
#   - with WATCH_MINUTES unset (dry runs, old callers) the opener looks once, as before.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
pass=0; fail=0
ok() { if eval "$2" > "$T/out" 2>&1; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; cat "$T/out"; fi; }

mkdir -p "$T/main/projects/sanad/tasks/34-lessons-appliances-1-2" "$T/main/projects/sanad/agent-runs"
touch "$T/main/projects/sanad/tasks/34-lessons-appliances-1-2/BRIEF.md" "$T/main/projects/sanad/tasks/34-lessons-appliances-1-2/REMOTE-AGENT"

cat > "$T/run.py" <<'PY'
# Usage: run.py <opener.py> <scenario>. Prints what the opener did; exits 1 when the scenario's expectation fails.
import importlib.util as u, sys
from datetime import datetime, timedelta, timezone

spec = u.spec_from_file_location("o", sys.argv[1]); o = u.module_from_spec(spec); spec.loader.exec_module(o)
scenario = sys.argv[2]
B = "agent/34-lessons-appliances-1-2"
now = datetime.now(timezone.utc)
iso = lambda m: (now - timedelta(minutes=m)).strftime("%Y-%m-%dT%H:%M:%SZ")
looks = {"n": 0}
did = []
work_from = {"finish": 3, "stale": 99, "never": 99, "once": 99}[scenario]   # the look on which the work is there
claim_age = 600 if scenario == "stale" else 20                              # minutes since the claim's base commit


def pages(path, limit=10):
    if path.endswith("/branches"):
        looks["n"] += 1
        return [{"name": B}]
    if "pulls?state=open" in path:
        return [{"number": 4, "head": {"sha": "a" * 40, "ref": B, "repo": {"owner": {"login": "sanad-agents"},
                 "full_name": "sanad-agents/r"}}, "base": {"ref": "main"}}] if "opened" in did else []
    return []


def call(method, path, token=None, body=None, raw=False):
    if "/compare/" in path:
        if looks["n"] < work_from:
            return 200, {"ahead_by": 0, "merge_base_commit": {"commit": {"committer": {"date": iso(claim_age)}}}}
        return 200, {"ahead_by": 3, "commits": [{"commit": {"committer": {"date": iso(30)}}}]}
    if "/contents/" in path and not raw:
        return 200, [{"name": "2026-12-20-34-lessons-appliances-1-2-1.md", "type": "file"}]
    if raw:
        return 200, "run log"
    if method == "POST" and path.endswith("/pulls"):
        did.append("opened"); return 201, {"number": 4}
    if method == "POST" and "agent-pr-opener.yml/dispatches" in path:
        did.append("restart " + body["inputs"]["watch_round"]); return 204, {}
    if method == "POST" and "/dispatches" in path:
        did.append("started " + path.split("/workflows/")[1].split("/")[0]); return 204, {}
    if "/status" in path:
        return 200, {"statuses": []}
    return 404, {"message": "not in the test"}


def sleep(seconds):                     # the clock jumps instead of waiting
    o.START -= timedelta(seconds=seconds)


o.pages, o.call, o.time.sleep = pages, call, sleep
o.main()
print("looks:", looks["n"], "did:", did)
want = {
    "finish": lambda: looks["n"] == 3 and did[:1] == ["opened"] and "started agent-lesson-tester.yml" in did
                      and not any(d.startswith("restart") for d in did),
    "stale": lambda: looks["n"] == 1 and did == [],
    "never": lambda: looks["n"] == 9 and did == [f"restart {o.WATCH_ROUND + 1}"] if o.WATCH_ROUND < o.WATCH_ROUNDS
                     else looks["n"] == 9 and did == [],
    "once": lambda: looks["n"] == 1 and did == [],
}[scenario]
sys.exit(0 if want() else 1)
PY

run() { env -i PATH="$PATH" REPO=o/r MAIN_ROOT="$T/main" GITHUB_TOKEN=x AGENT_PR_TOKEN=y "$@"; }
O="$SRC/scripts/agent-pr-opener.py"
ok "watch: a branch claimed at the start gets its pull request in the same run" 'run WATCH_MINUTES=45 python3 -I "$T/run.py" "$O" finish'
ok "watch: a stale claim is not watched" 'run WATCH_MINUTES=45 python3 -I "$T/run.py" "$O" stale'
ok "watch: still being written after 45 minutes, the opener starts itself again (round 1)" 'run WATCH_MINUTES=45 python3 -I "$T/run.py" "$O" never'
ok "watch: after the last round it does not start itself again" 'run WATCH_MINUTES=45 WATCH_ROUND=6 python3 -I "$T/run.py" "$O" never'
ok "watch: a bad watch round counts as 0" 'run WATCH_MINUTES=45 WATCH_ROUND="1;x" python3 -I "$T/run.py" "$O" never'
ok "watch: without WATCH_MINUTES it looks once" 'run python3 -I "$T/run.py" "$O" once'
ok "workflow: runs every 10 minutes and watches for 45" 'grep -q "cron: \"3,13,23,33,43,53 \* \* \* \*\"" "$SRC/.github/workflows/agent-pr-opener.yml" && grep -q "WATCH_MINUTES: \"45\"" "$SRC/.github/workflows/agent-pr-opener.yml"'

echo; echo "agent PR opener: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
