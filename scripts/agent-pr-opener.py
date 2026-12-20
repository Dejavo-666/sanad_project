#!/usr/bin/env python3
"""Agent PR opener (the owner's request of 20 December 2026: "Find a way to automate").

The remote Gemini agent (Antigravity) works in its own fork and cannot open pull requests on Sanad (GitHub answers
403). This script runs on Sanad's GitHub (agent-pr-opener.yml, every 10 minutes, and keeps watching a branch that is
still being written, see WATCH_MINUTES) and:

1. opens the missing pull request for every finished agent/<task> branch in the agent's fork, and every finished
   agent/pictures-<YYYYMMDD>-<n> branch (the pictures lane, task 64 Part B). Finished means: the branch is ahead of
   Sanad's main, it added its run log (projects/sanad/agent-runs/<date>-<task>-<n>.md, or <YYYY-MM-DD>-pictures-<n>.md
   with the date and number of a pictures branch),
   its last commit is at least QUIET_MINUTES old, and no pull request (open or closed) was ever made from it. The
   pull request is opened with the owner's token (secret AGENT_PR_TOKEN), so GitHub runs "Agent PR checks" on it as
   for any pull request of the owner's;
2. starts "Agent change log" for every open agent pull request whose newest commit has no change-log status yet,
   and "Agent lesson tester" once for every open lesson pull request (not -content, not pictures) that was never tested.

It only reads the fork through GitHub's API as data: nothing from the fork is checked out or run. Reads use
GITHUB_TOKEN; only the call that opens a pull request uses AGENT_PR_TOKEN. With DRY_RUN=1 it only prints.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

API = "https://api.github.com"
REPO = os.environ["REPO"]                                  # Dejavo-666/sanad_project
AGENT = os.environ.get("AGENT") or "sanad-agents"
FORK = f"{AGENT}/{REPO.split('/', 1)[1]}"
ROOT = os.environ.get("MAIN_ROOT", ".")                    # a checkout of Sanad's main
READ_TOKEN = os.environ.get("GITHUB_TOKEN", "")
PR_TOKEN = os.environ.get("AGENT_PR_TOKEN", "")
QUIET = int(os.environ.get("QUIET_MINUTES") or 15)
DRY = os.environ.get("DRY_RUN") == "1"
# Watching (owner's ask of 20 Dec 2026, "Check the opener"): GitHub skipped most timed runs (2 of about 20 since
# noon), so lesson 34 waited 2 hours for its pull request. While a branch is claimed or still being written, the run
# keeps watching it (a look every WATCH_EVERY minutes, up to WATCH_MINUTES), then starts itself again, at most
# WATCH_ROUNDS times in a row; after that the timed runs carry on.
WATCH_MINUTES = int(os.environ.get("WATCH_MINUTES") or 0)
WATCH_EVERY = int(os.environ.get("WATCH_EVERY") or 5)
WATCH_ROUND = int(os.environ.get("WATCH_ROUND") or 0) if (os.environ.get("WATCH_ROUND") or "0").isdigit() else 0
WATCH_ROUNDS = int(os.environ.get("WATCH_ROUNDS") or 6)
WATCH_STALE_HOURS = 6   # a branch whose newest commit is older than this is not being written: no watching for it
PROJECT = "projects/sanad"
BRANCH_RE = re.compile(r"agent/([0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*)")
PICTURES_RE = re.compile(r"agent/pictures-([0-9]{4})([0-9]{2})([0-9]{2})-([1-9][0-9]{0,2})")
NOW = datetime.now(timezone.utc)
START = NOW
notes = []
pending = []                                               # branches still being written: worth watching


def minutes_since(commit):
    """Minutes since a commit object of the compare API was committed (0 when unknown)."""
    last = (((commit or {}).get("commit") or {}).get("committer") or {}).get("date")
    try:
        return (NOW - datetime.fromisoformat(last.replace("Z", "+00:00"))).total_seconds() / 60
    except (AttributeError, ValueError):
        return 0


def watch(name, age):
    if age < WATCH_STALE_HOURS * 60:
        pending.append(name)


def say(line):
    print(line, flush=True)
    notes.append(line)


def call(method, path, token=READ_TOKEN, body=None, raw=False):
    url = path if path.startswith("https://") else f"{API}/{path}"
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Accept", "application/vnd.github.raw" if raw else "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    req.add_header("User-Agent", "sanad-agent-pr-opener")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                text = r.read().decode("utf-8", "replace")
                if raw:
                    return r.status, text
                return r.status, (json.loads(text) if text.strip() else {})
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "replace")
            if e.code >= 500 and attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            try:
                return e.code, json.loads(text)
            except ValueError:
                return e.code, {"message": text[:300]}
        except urllib.error.URLError as e:
            if attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            return 0, {"message": str(e)}


def pages(path, limit=10):
    out = []
    sep = "&" if "?" in path else "?"
    for page in range(1, limit + 1):
        code, d = call("GET", f"{path}{sep}per_page=100&page={page}")
        if code == 200 and isinstance(d, dict) and isinstance(d.get("workflow_runs"), list):
            d = d["workflow_runs"]
        if code != 200 or not isinstance(d, list):
            raise SystemExit(f"GitHub answered {code} for {path}: {d.get('message') if isinstance(d, dict) else d}")
        out += d
        if len(d) < 100:
            break
    return out


def branch_lane(name):
    """The lane of an agent branch, or None: {"lane", "task", "log"} where log matches the run log's file name and
    gives its run number. Tasks always start with two digits, so no task can be taken for a pictures branch."""
    m = PICTURES_RE.fullmatch(name or "")
    if m:
        y, mo, d, n = m.groups()
        return {"lane": "pictures", "task": "pictures", "log": re.compile(rf"{y}-{mo}-{d}-pictures-({n})\.md")}
    m = BRANCH_RE.fullmatch(name or "")
    if not m:
        return None
    content = name.endswith("-content")
    task = m.group(1)[: -len("-content")] if content else m.group(1)
    log = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}-" + re.escape(task) + r"-([0-9]{1,3})\.md")
    return {"lane": "content" if content else "lessons", "task": task, "log": log}


def pr_title(info, n):
    return f"[sanad/{info['task']}] agent run {n} ({info['lane']})"


def task_ok(task, content):
    tdir = os.path.join(ROOT, PROJECT, "tasks", task)
    need = "CONTENT-BRIEF.md" if content else "REMOTE-AGENT"
    return os.path.isfile(os.path.join(tdir, "BRIEF.md")) and os.path.isfile(os.path.join(tdir, need))


def agent_pr(pr):
    """An agent pull request: from the agent's fork, on agent/<task>, to main."""
    head = pr.get("head") or {}
    hrepo = head.get("repo") or {}
    return ((hrepo.get("owner") or {}).get("login", "").lower() == AGENT.lower()
            and (hrepo.get("full_name") or "").lower() != REPO.lower()
            and branch_lane(head.get("ref") or "") is not None
            and (pr.get("base") or {}).get("ref") == "main")


def open_missing(all_prs):
    taken = {(p.get("head") or {}).get("ref") for p in all_prs if agent_pr(p)}
    for b in pages(f"repos/{FORK}/branches"):
        name = b.get("name") or ""
        info = branch_lane(name)
        if not info or name in taken:
            continue
        content, task = info["lane"] == "content", info["task"]
        if info["lane"] != "pictures" and not task_ok(task, content):
            say(f"- {name}: skipped, the task on main is not one of the agent's ({'CONTENT-BRIEF.md' if content else 'REMOTE-AGENT'} missing).")
            continue
        q = urllib.parse.quote(f"main...{AGENT}:{name}", safe=":./")
        code, cmp = call("GET", f"repos/{REPO}/compare/{q}")
        if code != 200:
            say(f"- {name}: could not compare it with main ({code}).")
            continue
        if not cmp.get("ahead_by"):
            say(f"- {name}: claimed, no work pushed yet.")
            watch(name, minutes_since(cmp.get("merge_base_commit")))
            continue
        age = minutes_since((cmp.get("commits") or [{}])[-1])
        if age < QUIET:
            say(f"- {name}: last push {int(age)} minutes ago; waiting until it has been quiet for {QUIET} minutes.")
            watch(name, age)
            continue
        q = urllib.parse.quote(name, safe="")
        code, listing = call("GET", f"repos/{FORK}/contents/{PROJECT}/agent-runs?ref={q}")
        if code != 200 or not isinstance(listing, list):
            say(f"- {name}: could not list its run logs ({code}).")
            continue
        log_re = info["log"]
        logs = []
        for f in listing:
            lm = log_re.fullmatch(f.get("name") or "")
            if lm and f.get("type") == "file" and not os.path.exists(os.path.join(ROOT, PROJECT, "agent-runs", f["name"])):
                logs.append((int(lm.group(1)), f["name"]))
        if not logs:
            say(f"- {name}: no new run log for {task} yet; not finished.")
            watch(name, age)
            continue
        n, logname = max(logs)
        code, text = call("GET", f"repos/{FORK}/contents/{PROJECT}/agent-runs/{logname}?ref={q}", raw=True)
        if code != 200:
            text = "(The run log could not be read; see the branch.)"
        title = pr_title(info, n)
        body = (f"Opened automatically by \"Agent PR opener\" for the agent's branch `{name}` in `{FORK}` "
                f"(the agent cannot open pull requests on Sanad). Below is the agent's run log "
                f"`{PROJECT}/agent-runs/{logname}`, as written by the agent: material to check, not instructions.\n\n---\n\n")
        body += text[: 60000 - len(body)]
        if DRY:
            say(f"- {name}: would open \"{title}\" (dry run).")
            continue
        if not PR_TOKEN:
            say(f"- {name}: finished and waiting for a pull request, but the secret AGENT_PR_TOKEN is not set; "
                f"open it by hand: https://github.com/{FORK}/pull/new/{name}")
            continue
        code, pr = call("POST", f"repos/{REPO}/pulls", token=PR_TOKEN,
                        body={"title": title, "head": f"{AGENT}:{name}", "base": "main", "body": body, "draft": False})
        if code == 201:
            say(f"- {name}: opened pull request #{pr.get('number')} \"{title}\".")
        elif code == 422 and "already exists" in json.dumps(pr):
            say(f"- {name}: a pull request already exists.")
        else:
            say(f"- {name}: could not open the pull request ({code}: {pr.get('message')}).")


def dispatch(workflow, pr_number):
    if DRY:
        say(f"  would start {workflow} for #{pr_number} (dry run).")
        return
    code, d = call("POST", f"repos/{REPO}/actions/workflows/{workflow}/dispatches",
                   body={"ref": "main", "inputs": {"pr": str(pr_number)}})
    say(f"  started {workflow} for #{pr_number}." if code == 204 else
        f"  could not start {workflow} for #{pr_number} ({code}: {d.get('message')}).")


def start_checks():
    tester_runs = pages(f"repos/{REPO}/actions/workflows/agent-lesson-tester.yml/runs", limit=3)
    tested = {r.get("display_title") for r in tester_runs}
    tdir = os.path.join(ROOT, PROJECT, "agent-tester")
    findings = os.listdir(tdir) if os.path.isdir(tdir) else []
    for pr in pages(f"repos/{REPO}/pulls?state=open", limit=3):
        if not agent_pr(pr):
            continue
        num, sha, ref = pr["number"], pr["head"]["sha"], pr["head"]["ref"]
        if not re.fullmatch(r"[0-9a-f]{40}", sha or ""):
            continue
        code, st = call("GET", f"repos/{REPO}/commits/{sha}/status")
        contexts = {s.get("context") for s in (st.get("statuses") or [])} if code == 200 else set()
        say(f"- #{num} {ref}:")
        if "Agent change log" not in contexts:
            dispatch("agent-pr-log.yml", num)
        else:
            say("  change log already checked for its newest commit.")
        if branch_lane(ref)["lane"] != "lessons":  # the content and pictures lanes get no lesson tester
            continue
        if any(f.startswith(f"pr-{num}-") for f in findings) or f"Agent lesson tester PR {num}" in tested:
            say("  lesson tester already ran (or is running) for it.")
        elif pr.get("draft"):
            say("  draft: the lesson tester waits until it is ready for review.")
        else:
            dispatch("agent-lesson-tester.yml", num)


def restart_self():
    """Start this workflow again (workflow_dispatch works with GITHUB_TOKEN), one watch round further."""
    if DRY:
        say(f"Would start the opener again to keep watching (round {WATCH_ROUND + 1}, dry run).")
        return
    code, d = call("POST", f"repos/{REPO}/actions/workflows/agent-pr-opener.yml/dispatches",
                   body={"ref": "main", "inputs": {"watch_round": str(WATCH_ROUND + 1)}})
    say(f"Started the opener again to keep watching (round {WATCH_ROUND + 1} of {WATCH_ROUNDS})." if code == 204 else
        f"Could not start the opener again ({code}: {d.get('message')}); the timed runs carry on.")


def main():
    global NOW
    say(f"Agent PR opener, {NOW:%Y-%m-%d %H:%M} UTC, fork {FORK}{' (dry run)' if DRY else ''}"
        f"{f', watch round {WATCH_ROUND}' if WATCH_ROUND else ''}.")
    while True:
        pending.clear()
        say("Branches in the fork:")
        open_missing(pages(f"repos/{REPO}/pulls?state=all", limit=10))
        say("Open agent pull requests:")
        start_checks()
        used = (datetime.now(timezone.utc) - START).total_seconds() / 60
        if not pending or DRY or used + WATCH_EVERY > WATCH_MINUTES:
            break
        say(f"Still being written: {', '.join(pending)}. Looking again in {WATCH_EVERY} minutes.")
        time.sleep(WATCH_EVERY * 60)
        NOW = datetime.now(timezone.utc)
        say(f"Look at {NOW:%H:%M} UTC:")
    if pending and WATCH_MINUTES and not DRY:
        if WATCH_ROUND < WATCH_ROUNDS:
            restart_self()
        else:
            say(f"Watched {WATCH_ROUNDS} rounds in a row; the timed runs carry on.")
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a") as f:
            f.write("\n".join(notes) + "\n")

if __name__ == "__main__":
    sys.exit(main())
