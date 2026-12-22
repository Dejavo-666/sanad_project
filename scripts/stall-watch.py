"""Stall alert (the owner's request of 22 December 2026): says so on the review queue when the automation has stopped.

    python3 scripts/stall-watch.py <project>

Run by .github/workflows/stall-watch.yml about once an hour, and also on every push to main and whenever Records, Costs
(after every build attempt) or the PR opener ends, so it does not depend on GitHub's schedule alone (the schedule is what went quiet on 21 December).
It uses no model. It posts one comment on the review-queue pull request (REVIEW_QUEUE_PR in workflow.conf) per
problem, never the same problem twice (a failing opener or Records run: once a day), and nothing while everything runs. The project's Claude thread follows that
pull request, so the comment wakes it.

What it checks:
1. Agent PR opener: no run started for 40 minutes -> starts one itself. Comments only if that does not work, or if
   its last 3 runs failed.
2. A build (OpenCode round run) running for more than 8 hours (builder, tester and checks may take 7 together), or queued for more than 1 -> comment.
3. A task still waiting on GitHub (state STATUS="github") with no OpenCode round running and nothing finished in the
   last 75 minutes -> comment (the loop died, or its result was never collected).
4. The newest Records run failed -> comment.
5. An approved app task waiting more than 3 hours for its merge with no merge run going -> comment.

Settings for a test: SIMULATE=opener|build|loop|records makes that check see a stall, and posts a comment marked as a
test. DRY_RUN=1 prints instead of posting or starting anything.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

REPO = os.environ.get("GITHUB_REPOSITORY", "")
TOKEN = os.environ.get("GITHUB_TOKEN", "")
DRY = os.environ.get("DRY_RUN") == "1"
SIMULATE = os.environ.get("SIMULATE", "").strip()
NOW = datetime.now(timezone.utc)
API = "https://api.github.com"
WAIT = 10  # seconds between looks for the restarted opener


def call(method, path, body=None):
    req = urllib.request.Request(f"{API}/{path}", method=method,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json",
                                          "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "stall-watch"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()
            return r.status, (json.loads(data) if data else {})
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except ValueError:
            return e.code, {}


def when(text):
    return datetime.strptime(text, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc) if text else None


def minutes(t):
    return (NOW - t).total_seconds() / 60 if t else 1e9


def runs(workflow, n=30):
    code, d = call("GET", f"repos/{REPO}/actions/workflows/{workflow}/runs?per_page={n}")
    if code != 200:
        print(f"Could not read runs of {workflow} ({code}).")
        return None
    return d.get("workflow_runs") or []


def restart_opener(before):
    """Starts the PR opener and waits up to 2 minutes for the new run to appear."""
    code, _ = call("POST", f"repos/{REPO}/actions/workflows/agent-pr-opener.yml/dispatches", {"ref": "main"})
    if code not in (200, 204):
        print(f"  could not start it ({code}).")
        return False
    known = {r["id"] for r in before}
    for _ in range(12):
        time.sleep(WAIT)
        if any(r["id"] not in known for r in runs("agent-pr-opener.yml", 5) or []):
            print("  it is running again.")
            return True
    print("  no new run appeared.")
    return False


def conf(name, default=""):
    m = re.search(rf'^{name}="?([^"\n]*)"?', Path("workflow.conf").read_text(encoding="utf-8"), re.M)
    return m.group(1) if m else default


def main():
    project = sys.argv[1] if len(sys.argv) > 1 else "sanad"
    queue = conf("REVIEW_QUEUE_PR")
    alerts = []  # (key, text)

    # 1. The agent PR opener.
    op = runs("agent-pr-opener.yml", 5)
    if op is not None:
        newest = max((when(r["created_at"]) for r in op), default=None)
        age = minutes(newest)
        if SIMULATE == "opener":
            age = 180
        last3 = [r.get("conclusion") for r in op if r.get("status") == "completed"][:3]
        busy = any(r.get("status") in ("queued", "in_progress") for r in op)
        if SIMULATE == "opener" or (age > 40 and not busy):
            # A quiet schedule is common on GitHub, so start the opener and only speak up if that does not work.
            print(f"Agent PR opener: no run for {int(age)} minutes; starting one.")
            worked = False if SIMULATE else True if DRY else restart_opener(op)
            if not worked:
                alerts.append((f"opener-quiet-{newest:%Y%m%d%H%M}" if newest else "opener-quiet-none",
                               f"**Agent PR opener has not run for {int(age // 60)} h {int(age % 60)} min**, and starting it "
                               "from this check did not work. Finished agent branches get no pull request until it runs. "
                               "Start it: Actions > Agent PR opener > Run workflow."))
        if len(last3) == 3 and all(c == "failure" for c in last3):
            alerts.append((f"opener-failing-{NOW:%Y%m%d}",
                           "**Agent PR opener failed 3 times in a row.** Read the newest run's log: Actions > Agent PR opener."))

    # 2 and 3. Builds and the tasks waiting on them.
    rounds = runs("opencode-round.yml", 60)
    if rounds is not None:
        for r in rounds:
            if r.get("status") in ("queued", "in_progress", "waiting", "pending"):
                age = minutes(when(r["created_at"]))
                if age > 480 or (r["status"] != "in_progress" and age > 60) or (SIMULATE == "build" and r is rounds[0]):
                    alerts.append((f"build-long-{r['id']}",
                                   f"**A build has been {r['status'].replace('_', ' ')} for {int(age // 60)} h {int(age % 60)} min:** "
                                   f"{r.get('display_title')} ({r.get('html_url')}). It may be stuck; cancel and restart it."))
        tasks = sorted(Path(f"projects/{project}/tasks").glob("*/state"))
        simulated_loop = False
        for state in tasks:
            text = state.read_text(encoding="utf-8", errors="replace")
            if not re.search(r'^STATUS="?github"?', text, re.M):
                continue
            task = state.parent.name
            mine = [r for r in rounds if f"cloud/{project}/{task}/" in (r.get("display_title") or "")]
            active = [r for r in mine if r.get("status") != "completed"]
            last = max((when(r.get("updated_at")) for r in mine), default=None)
            upd = re.search(r'^UPDATED="?([0-9-]+ [0-9:]+)', text, re.M)
            since = last or (datetime.strptime(upd.group(1), "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc) if upd else None)
            quiet = minutes(since)
            if SIMULATE == "loop" and not simulated_loop:
                active, quiet, simulated_loop = [], 200, True
            if not active and quiet > 75:
                newest = mine[0]["id"] if mine else "none"
                alerts.append((f"loop-{task}-{newest}",
                               f"**{task} is waiting on GitHub, but no build is running** and nothing has happened for "
                               f"{int(quiet // 60)} h {int(quiet % 60)} min. The loop stopped, or its result was not "
                               "collected. Check the newest OpenCode round run for this task and the Records workflow."))

    # 4. Records.
    rec = runs("records.yml", 5)
    if rec is not None:
        done = [r for r in rec if r.get("status") == "completed"]
        if done and (done[0].get("conclusion") == "failure" or SIMULATE == "records"):
            alerts.append((f"records-{NOW:%Y%m%d}",
                           f"**The newest Records run failed** ({done[0].get('html_url')}). Rounds are not collected, "
                           "reviewed or started until Records works again."))

    # 5. Approved work that should merge by itself (scripts/merge-gate.sh).
    merges = runs("merge-approved.yml", 10)
    if merges is not None and not any(r.get("status") != "completed" for r in merges):
        for gate in sorted(Path(f"projects/{project}/tasks").glob("*/round-*/MERGE-GATE")):
            text = gate.read_text(encoding="utf-8", errors="replace")
            since = re.search(r"^TIME=([0-9-]+ [0-9:]+)", text, re.M)
            if "STATE=waiting" not in text or not since:
                continue
            age = minutes(datetime.strptime(since.group(1), "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc))
            state = (gate.parent.parent / "state").read_text(encoding="utf-8", errors="replace")
            if age > 180 and re.search(r'^STATUS="?review"?', state, re.M):
                task = gate.parent.parent.name
                alerts.append((f"merge-{task}-{since.group(1).replace(' ', 'T')}",
                               f"**{task} is approved but not merged after {int(age // 60)} hours**, and no merge run is going. "
                               f"Start it: Actions > Merge approved work > Run workflow, with {task} under \"again\"."))

    # A check that could not read GitHub must not look healthy: the run fails.
    unread = [n for n, r in (("Agent PR opener", op), ("OpenCode round", rounds), ("Records", rec), ("Merge approved work", merges)) if r is None]
    if not alerts:
        if unread:
            sys.exit(f"Could not check: {', '.join(unread)}.")
        print("Everything is running.")
        return
    # One comment per problem, never twice: earlier comments carry a hidden key.
    seen, failed = set(), False
    if queue:
        since = (NOW - timedelta(days=14)).strftime("%Y-%m-%dT%H:%M:%SZ")
        for page in range(1, 11):
            code, cs = call("GET", f"repos/{REPO}/issues/{queue}/comments?per_page=100&page={page}&since={since}")
            if code != 200:
                sys.exit(f"Could not read the review queue's comments ({code}); not posting, so nothing is said twice.")
            if not cs:
                break
            for c in cs:
                seen.update(re.findall(r"<!-- stall-key: (\S+) -->", c.get("body") or ""))
    for key, text in alerts:
        if SIMULATE:
            key = f"test-{os.environ.get('GITHUB_RUN_ID', NOW.strftime('%H%M%S'))}-{key}"
            text = "[Test of the stall alert, nothing is wrong] " + text
        if key in seen:
            print(f"Already said: {key}")
            continue
        body = f"Stalled: {text}\n\n<!-- stall-key: {key} -->"
        print(body)
        if DRY or not queue:
            continue
        code, _ = call("POST", f"repos/{REPO}/issues/{queue}/comments", {"body": body})
        print(f"  posted ({code}).")
        failed = failed or code != 201
    if failed or unread:
        sys.exit(f"Not everything worked: {'an alert was not posted; ' if failed else ''}unread: {unread or 'nothing'}.")


if __name__ == "__main__":
    main()
