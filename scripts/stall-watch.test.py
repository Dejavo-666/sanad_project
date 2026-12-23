"""Tests scripts/stall-watch.py against a made-up GitHub (no network): python3 scripts/stall-watch.test.py"""
import contextlib
import importlib.util
import io
import os
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("stall_watch", HERE / "stall-watch.py")
sw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sw)
sw.WAIT = 0
sw.REPO = "owner/repo"
CLOCK = datetime.now(timezone.utc)  # one moment for the whole test
bad = 0


def ago(m):
    return (CLOCK - timedelta(minutes=m)).strftime("%Y-%m-%dT%H:%M:%SZ")


def run(i, m, status="completed", conclusion="success", title="x"):
    return {"id": i, "created_at": ago(m), "updated_at": ago(m), "status": status, "conclusion": conclusion,
            "display_title": title, "html_url": f"https://example.test/{i}"}


def check(name, want, opener=None, rounds=None, records=None, state="approved", restart=True, comments=None, code=200, gate=None, merges=None,
          files=(), refs=None, life=(), timers=None, looks=None, records_starts=None):
    """want: the start of each stall key expected in new comments; returns the comments for a second pass.
    files: (name in round-1, text, minutes ago, author); refs: {branch of the round: minutes ago}; life: (minutes ago,
    author) of commits on the lock; looks: must the 30-minute timer be started; records_starts: must Records be."""
    global bad
    opener = [run(1, 5)] if opener is None else opener
    data = {"agent-pr-opener.yml": opener, "opencode-round.yml": rounds or [], "records.yml": records or [run(3, 5)],
            "merge-approved.yml": merges or [], "stall-timer.yml": timers or []}
    comments = comments if comments is not None else []
    before, started = len(comments), []

    def call(method, path, body=None):
        if path.endswith("/dispatches"):
            started.append(path.split("/workflows/")[1].split("/")[0])
            if restart and "opener" in path:
                data["agent-pr-opener.yml"] = [run(99, 0, "queued", None)] + data["agent-pr-opener.yml"]
            return 204, {}
        if "/runs?" in path:
            return code, {"workflow_runs": data[path.split("/workflows/")[1].split("/")[0]]}
        if method == "POST":
            comments.append({"body": body["body"], "created_at": ago(0)})
            return 201, {}
        if "/matching-refs/" in path:
            assert path.endswith("/heads/cloud/sanad/26-x/r1"), path
            return 200, [{"ref": f"refs/heads/cloud/sanad/26-x/r1/{b}", "object": {"sha": b}} for b in refs or {}] + [{"ref": "refs/heads/cloud/sanad/26-x/r1-a1/start", "object": {"sha": "x"}}]
        if "/git/commits/" in path:
            return 200, {"committer": {"date": ago(refs[path.rsplit("/", 1)[1]])}}
        return 200, comments if "page=1&" in path else []

    sw.call, sw.NOW = call, CLOCK
    with tempfile.TemporaryDirectory() as d:
        t = Path(d, "projects/sanad/tasks/26-x")
        t.mkdir(parents=True)
        (t / "state").write_text(f'STATUS="{state}"\nROUND=1\nUPDATED="2026-01-01 00:00"\n')
        (t / "round-1").mkdir()

        def commit(m, who):
            date = (CLOCK - timedelta(minutes=m)).strftime("%Y-%m-%dT%H:%M:%S+0000")
            env = {**os.environ, "GIT_AUTHOR_NAME": who, "GIT_COMMITTER_NAME": who, "GIT_AUTHOR_DATE": date, "GIT_COMMITTER_DATE": date}
            subprocess.run(["git", "-C", d, "add", "-A"], check=True)
            subprocess.run(["git", "-C", d, "-c", f"user.name={who}", "-c", "user.email=x@localhost", "commit", "-qm", "x"], check=True, env=env)

        subprocess.run(["git", "init", "-q", d], check=True)
        commit(3000, "Agent Workflow")
        for file, text, m, who in files:
            (t / "round-1" / file).write_text(text)
            commit(m, who)
        for m, who in life:
            Path(d, "projects/sanad/ORCHESTRATOR.lock").write_text(f"BEAT={m}\n")
            commit(m, who)
        if gate:
            (t / "round-1" / "REVIEW.md").write_text("VERDICT: APPROVED\n")
            when = (CLOCK - timedelta(minutes=gate)).strftime("%Y-%m-%d %H:%M")
            (t / "round-1" / "MERGE-GATE").write_text(f"STATE=waiting\nWORK=x\nTIME={when}\n")
        Path(d, "workflow.conf").write_text('REVIEW_QUEUE_PR="1"   # queue\n')
        old = os.getcwd()
        os.chdir(d)
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                sys.argv = ["stall-watch.py", "sanad"]
                try:
                    sw.main()
                    failed = False
                except SystemExit as e:
                    failed = bool(e.code)
        finally:
            os.chdir(old)
    got = [c["body"].split("stall-key: ")[1] for c in comments[before:]]
    good = len(got) == len(want) and all(g.startswith(w) for g, w in zip(got, want)) and failed == (code != 200)
    good = good and looks in (None, "stall-timer.yml" in started) and records_starts in (None, "records.yml" in started)
    bad += not good
    print("ok   " if good else "FAIL ", name, "" if good else f"wanted {want}, got {got}, failed={failed}, started={started}")
    return comments, started


T = "OpenCode round cloud/sanad/26-x/r1-a1/start"
check("healthy: says nothing", [])
_, s = check("quiet opener that restarts: started, says nothing", [], opener=[run(1, 300)])
bad += s != ["agent-pr-opener.yml"]
c, _ = check("quiet opener that does not restart: one alert", ["opener-quiet-"], opener=[run(1, 300)], restart=False)
check("same stall an hour later: not said again", [], opener=[run(1, 300)], restart=False, comments=c)
_, s = check("opener still at work: left alone", [], opener=[run(1, 50, "in_progress", None)])
bad += "agent-pr-opener.yml" in s
check("opener failing 3 times", ["opener-failing-"], opener=[run(i, 5 * i, "completed", "failure") for i in (1, 2, 3)])
check("task on GitHub with a build at work: healthy", [], rounds=[run(7, 90, "in_progress", None, T)], state="github")
check("task on GitHub, last build ended 10 minutes ago: healthy", [], rounds=[run(7, 10, title=T)], state="github")
check("task on GitHub, last build ended 2 hours ago", ["loop-26-x-7"], rounds=[run(7, 120, title=T)], state="github")
check("task on GitHub that never got a build", ["loop-26-x-none"], state="github")
check("build running for 7 hours: within the time limits", [], rounds=[run(7, 420, "in_progress", None, T)], state="github")
check("build running for 9 hours", ["build-long-7"], rounds=[run(7, 540, "in_progress", None, T)], state="github")
check("build queued for 2 hours", ["build-long-7"], rounds=[run(7, 120, "queued", None, T)], state="github")
check("newest Records run failed", ["records-2"], records=[run(3, 5, "completed", "failure")])
check("approved 4 hours ago, no merge run going", ["merge-26-x-"], state="review", gate=240)
check("approved 4 hours ago, a merge run at work: healthy", [], state="review", gate=240, merges=[run(8, 60, "in_progress", None)])
check("approved an hour ago: healthy", [], state="review", gate=60)
check("merged: healthy", [], gate=600)
check("GitHub cannot be read: the run fails instead of looking healthy", [], code=500)

# Lost signals (23 December 2026).
BOT, ME = "Agent Workflow", "sanad-bot"
REQ = ("REVIEW-REQUEST.md", "x")
check("nothing under way: no timer", [], looks=False)
check("build at work: looks again in 30 minutes", [], rounds=[run(7, 90, "in_progress", None, T)], state="github", looks=True)
check("a timer waits already: no second one", [], rounds=[run(7, 90, "in_progress", None, T)], state="github", timers=[run(9, 5, "in_progress", None)], looks=False)
check("the timer that started this check is about to end: a new one", [], rounds=[run(7, 90, "in_progress", None, T)], state="github", timers=[run(9, 31, "in_progress", None)], looks=True)
check("task 27: result back, Records ran, main still says building: Records again, no comment", [], state="github", refs={"result": 40, "records": 39},
      rounds=[run(7, 40, title=T)], records=[run(3, 39)], records_starts=True, looks=True)
check("result back 2 minutes ago: Records gets its time", [], state="github", refs={"result": 2}, records=[run(3, 60)], records_starts=False, looks=True)
check("result back, Records at work: left alone", [], state="github", refs={"result": 40}, records=[run(3, 30, "in_progress", None)], records_starts=False, looks=True)
check("result back, 3 Records runs did not help: one alert", ["back-26-x-r1-result-"], state="github", refs={"result": 200},
      records=[run(i, 20 * i) for i in (1, 2, 3)], records_starts=False)
check("review pushed but not taken in: Records", [], state="review", refs={"review": 60}, records=[run(3, 20)], files=[(*REQ, 300, BOT)], records_starts=True)
check("fix pushed but not taken in: Records", [], state="changes", refs={"fix": 60}, records=[run(3, 20)], files=[("STUCK", "changes 1: Fix due\n", 300, BOT)], records_starts=True)
check("round collected but never sent for review: Records", [], state="review", records=[run(3, 20)], records_starts=True)
check("review due for 10 minutes: waits", [], state="review", files=[(*REQ, 10, BOT)], looks=True)
c, _ = check("review due for 40 minutes, no sign of life: sent again", ["signal-26-x-r1-"], state="review", files=[(*REQ, 40, BOT)], looks=True)
bad += not c[0]["body"].startswith("Review due: sanad/26-x round 1. Instructions: projects/sanad/tasks/26-x/round-1/REVIEW-REQUEST.md") or "@" in c[0]["body"]
check("a bot commit on the lock is no sign of life", ["signal-26-x-r1-"], state="review", files=[(*REQ, 40, BOT)], life=[(20, BOT)])
check("review due, beat after it: under way", [], state="review", files=[(*REQ, 200, BOT)], life=[(190, ME)], looks=True)
check("beat only before it was due: sent again", ["signal-26-x-r1-"], state="review", files=[(*REQ, 40, BOT)], life=[(50, ME)])
check("sent for review by the conversation itself: it knows", [], state="review", files=[(*REQ, 90, ME)], looks=True)
check("beat 7 hours ago and no review since: sent again", ["signal-26-x-r1-"], state="review", files=[(*REQ, 430, BOT)], life=[(420, ME)])
check("reviewer's fix pushed an hour ago: under way", [], state="review", files=[(*REQ, 300, BOT)], refs={"fix": 60}, records_starts=False, looks=True)
check("fix due for 40 minutes: sent again", ["signal-26-x-r1-"], state="changes", files=[("STUCK", "changes 1: Fix due (x): y\n", 40, BOT)])
check("an old round's STUCK does not count", [], state="changes", files=[("STUCK", "review 1: x\n", 40, BOT)])
check("the owner decides and was told: left alone", [], state="changes", files=[("STUCK", "changes 1: OWNER DECIDES: x\n", 900, BOT)], life=[(890, ME)], looks=False)
check("approved but the merge checks failed: sent again", ["signal-26-x-r1-"], state="review", files=[("REVIEW.md", "x", 100, BOT), ("MERGE-GATE", "STATE=failed\n", 40, BOT)])

# The second time names the owner, and there is no third.
two = dict(state="review", files=[(*REQ, 70, BOT)])
c, _ = check("not started: sent again", ["signal-26-x-r1-"], looks=True, **two)
check("sent again just now: waits", [], comments=c, looks=True, **two)
c[0]["created_at"] = ago(30)
check("still nobody 30 minutes later: sent once more, naming the owner", ["signal-26-x-r1-"], comments=c, looks=False, **two)
bad += "@owner " not in c[1]["body"] or not c[1]["body"].rstrip().endswith("-2 -->")
c[1]["created_at"] = ago(1)
check("never a third time", [], comments=c, looks=False, **two)
print(f"{'FAILED' if bad else 'passed'}")
sys.exit(1 if bad else 0)
