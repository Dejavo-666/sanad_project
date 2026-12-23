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
6. Work that is back on its GitHub branch while main does not show it (its records got lost) -> starts Records, which
   brings it to main and posts what is due. Comments only when 3 Records runs did not help.
7. A review, fix or decision that was posted while nobody showed a sign of life -> posts it again after about 30
   minutes, and once more 30 minutes later with the owner's name in it, because then GitHub tells the owner too (on
   22 December both notices for task 27 were posted, but the conversation's link to the queue had ended). A sign of
   life is any commit on main, not made by GitHub's scripts, that touches the orchestrator lock ("wf.sh orchestrator
   <project> beat") or the task's folder. After one, 6 hours without a result start the count again.

Checks 6 and 7 (the owner's request of 23 December 2026) need a look every 30 minutes. GitHub's own schedule skips most
runs, so while a task is under way this script starts .github/workflows/stall-timer.yml, which waits 30 minutes and
starts this check again.

Settings for a test: SIMULATE=opener|build|loop|records makes that check see a stall, and posts a comment marked as a
test. DRY_RUN=1 prints instead of posting or starting anything.
"""
import json
import os
import re
import subprocess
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
RUNNER = "Agent Workflow"  # the name GitHub's scripts commit with
RESEND = 25  # minutes without a sign of life before a notice is sent again (the check comes about every 30)
QUIET = 360  # minutes after the last sign of life; a review with its fixes took up to 4 hours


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


def start(workflow, **inputs):
    if DRY:
        print(f"  (dry run: {workflow} not started)")
        return True
    code, _ = call("POST", f"repos/{REPO}/actions/workflows/{workflow}/dispatches", {"ref": "main", **({"inputs": inputs} if inputs else {})})
    return code in (200, 204)


def commits(*paths):
    """(time, author) of the commits on main that touched these paths, newest first."""
    out = subprocess.run(["git", "log", "-200", "--format=%at|%an", "--", *map(str, paths)], capture_output=True, text=True, check=True).stdout
    return [(datetime.fromtimestamp(int(t), timezone.utc), name) for t, name in (line.split("|", 1) for line in out.splitlines())]


def branches(project, task, rnd):
    """The round's branches on GitHub: {"result": commit, "review": commit, ...}."""
    prefix = f"refs/heads/cloud/{project}/{task}/r{rnd}/"
    code, d = call("GET", f"repos/{REPO}/git/matching-{prefix.rstrip('/')}")  # also r1-a1 and r10: left out below
    if code != 200:
        sys.exit(f"Could not read the branches of {task} ({code}).")
    return {x["ref"][len(prefix):]: x["object"]["sha"] for x in d if x["ref"].startswith(prefix)}


def pushed(sha):
    code, d = call("GET", f"repos/{REPO}/git/commits/{sha}")
    if code != 200:
        sys.exit(f"Could not read commit {sha} ({code}).")
    return when(d["committer"]["date"])


def comments_said(queue):
    """What was posted on the review queue in the last 14 days: {hidden key: time}."""
    said, since = {}, (NOW - timedelta(days=14)).strftime("%Y-%m-%dT%H:%M:%SZ")
    for page in range(1, 11) if queue else ():
        code, cs = call("GET", f"repos/{REPO}/issues/{queue}/comments?per_page=100&page={page}&since={since}")
        if code != 200:
            sys.exit(f"Could not read the review queue's comments ({code}); not posting, so nothing is said twice.")
        if not cs:
            break
        for c in cs:
            for key in re.findall(r"<!-- stall-key: (\S+) -->", c.get("body") or ""):
                said[key] = when(c.get("created_at"))
    return said


def signals(project, folder, status, rnd, rec, said):
    """Checks 6 and 7 for one task. Returns (alerts, whether to look again in 30 minutes)."""
    task, rd = folder.name, folder / f"round-{rnd}"
    refs = branches(project, task, rnd)
    has = lambda name: (rd / name).is_file()  # noqa: E731
    stuck = (rd / "STUCK").read_text(encoding="utf-8", errors="replace").strip() if has("STUCK") else ""
    stuck = stuck.split(": ", 1)[1] if stuck.startswith(f"{status} {rnd}: ") else ""
    gate = (rd / "MERGE-GATE").read_text(encoding="utf-8", errors="replace") if has("MERGE-GATE") else ""
    unmerged = status == "review" and "STATE=failed" in gate

    # 6. Back on GitHub, but not on main.
    back = None
    if status == "github" and "result" in refs:
        back, since = "result", pushed(refs["result"])
    elif status == "review" and not has("REVIEW.md") and "review" in refs:
        back, since = "review", pushed(refs["review"])
    elif (status in ("changes", "conflict") or unmerged) and "fix" in refs:
        back, since = "fix", pushed(refs["fix"])
    elif status == "review" and not has("REVIEW.md") and not has("REVIEW-REQUEST.md") and "records" not in refs and not stuck:
        back, since = "round", max((t for t, _ in commits(folder / "state")), default=NOW)
    if back:
        if rec is None or any(r.get("status") != "completed" for r in rec):
            return [], True  # Records is at work, or cannot be read (which fails this run below)
        tries = [r for r in rec if when(r["created_at"]) >= since]
        if minutes(max([since] + [when(r["updated_at"]) for r in tries])) < 10:
            return [], True
        if len(tries) < 3:
            print(f"{task}: its {back} is back on GitHub but not on main; starting Records (try {len(tries) + 1} of 3).")
            if start("records.yml", project=project):
                return [], True
        return [(f"back-{task}-r{rnd}-{back}-{since:%Y%m%d%H%M}",
                 f"Stalled: **{task} round {rnd}: its {back} is back on GitHub, but main does not show it**, and starting "
                 "Records did not help. Read the newest run: Actions > Records.")], False

    # 7. Posted, but nobody reacted.
    if stuck:
        what, source = f"{project}/{task} round {rnd}: {stuck}", rd / "STUCK"
    elif unmerged:
        what, source = (f"Fix due: {project}/{task} round {rnd} is approved but NOT merged; see {rd}/MERGE-CHECK.md and the "
                        '"Fix due" notice before this one.'), rd / "MERGE-GATE"
    elif status == "review" and not has("REVIEW.md"):
        source = rd / "REVIEW-REQUEST.md"
        what = f"Review due: {project}/{task} round {rnd}. Instructions: {source}"
        if not source.is_file():
            what, source = f"{what} (missing on main: run bash scripts/cloud-review.sh send {project} {task})", folder / "state"
    else:
        return [], False
    posted = commits(source)
    if not posted:
        sys.exit(f"{source} has no commit in this copy of main.")
    due = posted[0][0]
    life = [t for t, name in commits(folder.parent.parent / "ORCHESTRATOR.lock", folder) if name != RUNNER and t >= due]
    if "fix" in refs:  # the reviewer's fix, pushed before its review
        life += [t for t in [pushed(refs["fix"])] if t >= due]
    if life and "OWNER DECIDES" in what:
        return [], False
    last = max(life, default=due)
    if minutes(last) < (QUIET if life else RESEND):
        return [], True
    key = f"signal-{task}-r{rnd}-{last:%Y%m%d%H%M%S}"
    quiet = f"{int(minutes(last) // 60)} h {int(minutes(last) % 60)} min"
    beat = f'First run: bash scripts/wf.sh orchestrator {project} beat --name "<this conversation\'s title>", so that this check sees it arrived.'
    if f"{key}-1" not in said:
        return [(f"{key}-1", f"{what}\n\nSent again: no sign of work on it for {quiet}. If it is under way, only run the beat. {beat}")], True
    if f"{key}-2" not in said:
        if minutes(said[f"{key}-1"]) < RESEND:
            return [], True
        return [(f"{key}-2", f"{what}\n\n@{REPO.split('/')[0]} Sent for the last time: no sign of work on it for {quiet}, so Claude "
                 "probably does not get these notices. Please open the project in Claude and write: \"Check the review queue.\" "
                 f"For Claude: {beat}")], False
    print(f"{task}: sent twice more already; waiting for a sign of life.")
    return [], False


def keep_looking():
    """Starts the 30-minute timer, unless one is waiting already. One that is about to end does not count."""
    timers = runs("stall-timer.yml", 10)
    if timers is not None and any(r.get("status") != "completed" and minutes(when(r["created_at"])) < 28 for r in timers):
        return True
    print("Looking again in 30 minutes.")
    return start("stall-timer.yml")


def conf(name, default=""):
    m = re.search(rf'^{name}="?([^"\n]*)"?', Path("workflow.conf").read_text(encoding="utf-8"), re.M)
    return m.group(1) if m else default


def main():
    project = sys.argv[1] if len(sys.argv) > 1 else "sanad"
    queue = conf("REVIEW_QUEUE_PR")
    alerts = []  # (key, text)
    again = False  # look again in 30 minutes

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
            again = again or bool(active) or quiet < 1440
            rnd = re.search(r"^ROUND=(\d+)", text, re.M)
            if rnd and "result" in branches(project, task, rnd.group(1)):
                continue  # the round is back: check 6
            if SIMULATE == "loop" and not simulated_loop:
                active, quiet, simulated_loop = [], 200, True
            if not active and quiet > 75:
                newest = mine[0]["id"] if mine else "none"
                alerts.append((f"loop-{task}-{newest}",
                               f"**{task} is waiting on GitHub, but no build is running** and nothing has happened for "
                               f"{int(quiet // 60)} h {int(quiet % 60)} min. The loop stopped, or its result was not "
                               "collected. Check the newest OpenCode round run for this task and the Records workflow."))

    # 4. Records.
    rec = runs("records.yml", 30)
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

    # 6 and 7. Lost signals.
    said = comments_said(queue)
    for state in sorted(Path(f"projects/{project}/tasks").glob("*/state")):
        text = state.read_text(encoding="utf-8", errors="replace")
        m = re.search(r'^STATUS="?(github|review|changes|conflict)"?\s*$', text, re.M)
        rnd = re.search(r"^ROUND=([1-9]\d*)", text, re.M)
        if m and rnd and not SIMULATE:
            more, look = signals(project, state.parent, m.group(1), rnd.group(1), rec, said)
            alerts += more
            again = again or look
    timer_ok = keep_looking() if again and not SIMULATE else True

    # A check that could not read GitHub must not look healthy: the run fails.
    unread = [n for n, r in (("Agent PR opener", op), ("OpenCode round", rounds), ("Records", rec), ("Merge approved work", merges)) if r is None]
    if not timer_ok:
        unread.append("the 30-minute timer (not started)")
    if not alerts:
        if unread:
            sys.exit(f"Could not check: {', '.join(unread)}.")
        print("Everything is running.")
        return
    # One comment per problem, never twice: earlier comments carry a hidden key.
    failed = False
    for key, text in alerts:
        if SIMULATE:
            key = f"test-{os.environ.get('GITHUB_RUN_ID', NOW.strftime('%H%M%S'))}-{key}"
            text = "[Test of the stall alert, nothing is wrong] " + text
        if key in said:
            print(f"Already said: {key}")
            continue
        body = f"{'' if key.startswith(('signal-', 'back-')) else 'Stalled: '}{text}\n\n<!-- stall-key: {key} -->"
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
