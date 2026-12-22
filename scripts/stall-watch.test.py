"""Tests scripts/stall-watch.py against a made-up GitHub (no network): python3 scripts/stall-watch.test.py"""
import contextlib
import importlib.util
import io
import os
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("stall_watch", HERE / "stall-watch.py")
sw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sw)
sw.WAIT = 0
bad = 0


def ago(m):
    return (datetime.now(timezone.utc) - timedelta(minutes=m)).strftime("%Y-%m-%dT%H:%M:%SZ")


def run(i, m, status="completed", conclusion="success", title="x"):
    return {"id": i, "created_at": ago(m), "updated_at": ago(m), "status": status, "conclusion": conclusion,
            "display_title": title, "html_url": f"https://example.test/{i}"}


def check(name, want, opener=None, rounds=None, records=None, state="approved", restart=True, comments=None, code=200, gate=None, merges=None):
    """want: the start of each stall key expected in new comments; returns the comments for a second pass."""
    global bad
    opener = [run(1, 5)] if opener is None else opener
    data = {"agent-pr-opener.yml": opener, "opencode-round.yml": rounds or [], "records.yml": records or [run(3, 5)],
            "merge-approved.yml": merges or []}
    comments = comments if comments is not None else []
    before, started = len(comments), []

    def call(method, path, body=None):
        if path.endswith("/dispatches"):
            started.append(path)
            if restart:
                data["agent-pr-opener.yml"] = [run(99, 0, "queued", None)] + data["agent-pr-opener.yml"]
            return 204, {}
        if "/runs?" in path:
            return code, {"workflow_runs": data[path.split("/workflows/")[1].split("/")[0]]}
        if method == "POST":
            comments.append({"body": body["body"]})
            return 201, {}
        return 200, comments if "page=1&" in path else []

    sw.call, sw.NOW = call, datetime.now(timezone.utc)
    with tempfile.TemporaryDirectory() as d:
        t = Path(d, "projects/sanad/tasks/26-x")
        t.mkdir(parents=True)
        (t / "state").write_text(f'STATUS="{state}"\nROUND=1\nUPDATED="2026-01-01 00:00"\n')
        if gate:
            (t / "round-1").mkdir()
            when = (datetime.now(timezone.utc) - timedelta(minutes=gate)).strftime("%Y-%m-%d %H:%M")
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
    bad += not good
    print("ok   " if good else "FAIL ", name, "" if good else f"wanted {want}, got {got}, failed={failed}")
    return comments, started


T = "OpenCode round cloud/sanad/26-x/r1-a1/start"
check("healthy: says nothing", [])
_, s = check("quiet opener that restarts: started, says nothing", [], opener=[run(1, 300)])
bad += len(s) != 1
c, _ = check("quiet opener that does not restart: one alert", ["opener-quiet-"], opener=[run(1, 300)], restart=False)
check("same stall an hour later: not said again", [], opener=[run(1, 300)], restart=False, comments=c)
_, s = check("opener still at work: left alone", [], opener=[run(1, 50, "in_progress", None)])
bad += len(s) != 0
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
print(f"{'FAILED' if bad else 'passed'}")
sys.exit(1 if bad else 0)
