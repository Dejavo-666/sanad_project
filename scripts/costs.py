"""Cost of every run, per task, round, attempt and role (the owner's request of 17 December 2026).

    python3 scripts/costs.py <project folder> [--fetch]

Writes <project>/COSTS.csv (one line per run) and <project>/COSTS.md (the same, readable, with totals per task).
Rebuilt by wf.sh after every round, by the records workflow, and after every GitHub loop attempt (costs.yml).

Where the numbers come from:
- OpenCode worker and tester runs: the "OpenCode usage:" line each run writes (tokens and the cost the provider
  reports). Finished rounds: tasks/<t>/round-N/RUN.log. With --fetch, rounds still running on GitHub are read from
  the newest attempt branch (cloud/<p>/<t>/rN-aM/start, file .handoff/HISTORY.md), so each attempt shows up as soon
  as it ends.
- Claude runs (Opus reviewer and fixer, in a cloud thread or the owner's main chat): a line
      Run usage: model=claude-opus-5-5 tokens_in=120000 tokens_out=30000 paid_by="Duet credit" minutes=25
  at the end of REVIEW.md (reviewer) or in the fix commit's message (fixer, copied into the round's RUN.log), and
  any line added by hand to <project>/CLAUDE-RUNS.csv (same columns as COSTS.csv; `wf.sh cost` adds one).
- The DeepSeek lesson tester on the remote agent's lesson pull requests: the "Tester run:" line (times, queue wait
  from the Actions API, verdict) and "OpenCode usage:" line of each <project>/agent-tester/pr-<N>-<task>.md.
- The remote Gemini agent in Antigravity (lessons, content and pictures lanes; task 64 Part B, the owner's request of
  20 December 2026 "Can usage be documanted when the task run"): one row per run log in <project>/agent-runs/ that has
  a "## Usage" part (started, ended, lane, counts, the plan quota if the agent could read it). Its counts and quota go
  in the result column; queue wait is n/a. Only run logs merged to main are read (a run log reaches main with its pull
  request), so a run shows up once its pull request merges. The agent never edits the cost log itself.
- Gemini rounds on the owner's computer: time only; Gemini shows % of the plan, not tokens (see USAGE.md).
- Running time and queue wait of each step (the owner's request of 20 December 2026), column queue_min:
  GitHub jobs (worker, tester, checks) come from the Actions API (created_at = queued once the jobs it needs ended,
  started_at, completed_at), kept in <project>/GITHUB-JOBS.csv so a rebuild without --fetch (or without gh) keeps them.
  The checks job gets a row of its own, role "checks", whose result names the checks it ran: "full" (whole suite
  plus all browser tests), "quick" (after a fresh tester pass that added only tests: typecheck, lint and those tests,
  the owner's rule of 20 December 2026) or "quick, then full" (the quick checks failed); quick ones only in rounds
  started before the tester's fix step replaced the fresh pass (also 20 December 2026). Opus reviewer and fixer
  waits come from git history on main: from the round's REVIEW-REQUEST.md (reviewer) or the earlier round's REVIEW.md
  (fixer) to the run's start. The start is started= on the Run usage line when given, else its end (the commit that
  added REVIEW.md, or the fix round's RUN.log) minus its minutes, an estimate shown with ~. In a shallow clone, or
  with no minutes and no started=, an Opus wait is left empty.
- The senior tester's fix step (the owner's rule of 20 December 2026: the build runs once; if it fails, the tester
  fixes the code): role "tester (fixing)", attempt "<N> (tester fix)" (branch rN-aNt), with its own tokens, time,
  queue wait and checks row. Its tests count on its row (the round's last tester row).
- Tests written in a round (the owner's request of 20 December 2026), column tests_added: new it()/test() cases (added
  minus removed, per file) in the round's own commit (the "Commit:" line of its CHANGES.md) against its parent, in the
  product's test files. Those under tests/unit/senior/<task>/ are the senior tester's (on the round's last tester row);
  the rest are the worker's (on its last worker row), or the Opus fixer's in a round made by the reviewer. Empty when
  the round has no commit yet (still running) or its commit is not in this repository (rounds before 17 December 2026).

tokens_in = fresh input + cached input; tokens_out = output + reasoning. cost_usd is what the provider charged;
a plan that reports no price (OpenCode Go, Gemini, Claude plan, Duet credit) leaves it empty and names the plan in
paid_by. list_price_usd is what a DeepSeek run would cost at DeepSeek's own list prices (peak), for comparison.
"""
import csv
import io
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

COLS = ["task", "round", "attempt", "role", "model", "started", "minutes", "tokens_in", "tokens_out",
        "cache_read", "cost_usd", "paid_by", "list_price_usd", "result", "source", "queue_min", "tests_added", "activity"]
JOB_COLS = ["run_id", "branch", "job", "created", "started", "completed", "result", "variant"]
QUICK_STEP = "Quick checks (the fresh pass added only tests)"  # rounds started before the tester's fix step (20 Dec 2026)
TESTER_ROLES = ("tester", "fresh tester", "tester (fixing)")
# Attempt branches: r1-a2f = the fresh tester pass (until 20 December 2026), r1-a2t = the tester's fix step.
ATTEMPT_KIND = {"f": " (fresh pass)", "t": " (tester fix)"}
FULL_STEP = "Run the product's checks"


def checks_variant(steps):
    """Which checks a checks job ran (the owner's rule of 20 December 2026), from its steps in the Actions API:
    "quick" (typecheck, lint and the fresh pass's new tests), "quick, then full" (the quick checks failed), or "full"."""
    ran = {st.get("name"): st.get("conclusion") not in (None, "skipped") for st in steps or []}
    quick, full = ran.get(QUICK_STEP, False), ran.get(FULL_STEP, True)
    return "quick, then full" if quick and full else "quick" if quick else "full"

# DeepSeek list prices per 1M tokens (api-docs.deepseek.com pricing, checked 17 Dec 2026): input cache miss, cache hit, output.
PRICES = {"flash": (0.30, 0.006, 1.20), "pro": (1.32, 0.044, 3.96)}


def price_kind(model):
    m = model.lower()
    if "deepseek" not in m:
        return None
    return "pro" if "pro" in m else "flash"


def paid_by(model):
    if model.startswith("deepseek/"):
        return "DeepSeek API"
    if model.startswith("opencode-go/"):
        return "OpenCode Go plan"
    if model.startswith("agy") or "gemini" in model:
        return "Gemini plan"
    return ""


def minutes(a, b):
    try:
        f = "%Y-%m-%d %H:%M"
        return str(int((datetime.strptime(b, f) - datetime.strptime(a, f)).total_seconds() // 60))
    except (TypeError, ValueError):
        return ""


def kv(text):
    """key=value pairs; values may be quoted."""
    return {k: (v1 if v1 else v2) for k, v1, v2 in re.findall(r'(\w+)=(?:"([^"]*)"|(\S+))', text)}


def apply_usage(cur, line):
    """Tokens, cost and DeepSeek list price from an "OpenCode usage:" line."""
    u = kv(line)
    n = lambda k: int(u.get(k, 0) or 0) if str(u.get(k, 0) or 0).isdigit() else 0
    cur["tokens_in"] = str(n("input") + n("cache_read") + n("cache_write"))
    cur["tokens_out"] = str(n("output") + n("reasoning"))
    cur["cache_read"] = str(n("cache_read"))
    try:
        c = float(u.get("cost_usd", ""))
        cur["cost_usd"] = f"{c:.4f}" if c > 0 else ""
    except ValueError:
        pass
    k = price_kind(cur["model"])
    if k:
        pi, pc, po = PRICES[k]
        est = (n("input") + n("cache_write")) * pi + n("cache_read") * pc + (n("output") + n("reasoning")) * po
        cur["list_price_usd"] = f"{est / 1e6:.4f}"


def agent_tester_rows(pdir):
    """The DeepSeek lesson tester on the remote agent's lesson pull requests (the owner's choice of 20 December 2026):
    one row per file in <project>/agent-tester/, from its "Tester run:" and "OpenCode usage:" lines."""
    rows = []
    for f in sorted((pdir / "agent-tester").glob("pr-*.md")) if (pdir / "agent-tester").is_dir() else []:
        # Only the head of the file: the findings below it are the model's text.
        text = f.read_text(encoding="utf-8", errors="replace").split("\n## ", 1)[0]
        run = next((l for l in text.splitlines() if l.startswith("Tester run:")), None)
        if run is None:
            continue
        u = kv(run)
        row = dict.fromkeys(COLS, "")
        model = u.get("model", "")
        start, end = (u.get(k, "").replace("T", " ").rstrip("Z") for k in ("started", "finished"))
        row.update(task=u.get("task", ""), attempt=f'PR {u.get("pr", "")}', role="lesson tester (agent PR)", model=model,
                   started=f"{start} UTC" if start else "", minutes=minutes(start, end), paid_by=paid_by(model),
                   queue_min=u.get("queue_min", ""), source=f"agent-tester/{f.name}",
                   result=f'verdict {u.get("verdict", "none")}' + ("" if u.get("exit", "0") == "0" else f' (exit code {u.get("exit")})'))
        usage = next((l for l in text.splitlines() if l.startswith("OpenCode usage:")), None)
        if usage:
            apply_usage(row, usage)
        rows.append(row)
    return rows


AGENT_PLAN = "Google AI plan (Antigravity)"


def run_log_usage(text):
    """The "- key: value" lines under "## Usage" of an agent run log, keys in lower case; None when there is none."""
    m = re.search(r"^## Usage[ \t]*\n(.*?)(?=^## |\Z)", text, re.M | re.S)
    if not m:
        return None
    out = {}
    for k, v in re.findall(r"^- ([A-Za-z][A-Za-z -]*?):[ \t]*(.*)$", m.group(1), re.M):
        out.setdefault(k.lower(), v.strip().strip("`"))
    return out


def agent_time(text):
    """"2026-12-21 06:02", "2026-12-21T06:02Z" or with " UTC" -> "2026-12-21 06:02"; "" when it is not such a time."""
    m = re.match(r"(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)", (text or "").strip())
    return f"{m.group(1)} {m.group(2)}" if m else ""


def agent_text(value, limit=200):
    """A run-log value as one safe table cell: no pipes or control characters, at most `limit` characters."""
    return re.sub(r"[|\x00-\x1f\x7f]", " ", str(value or "")).strip()[:limit]


def agent_run_rows(pdir):
    """The remote Gemini agent's runs (Antigravity): one row per run log with a "## Usage" part."""
    rows = []
    folder = pdir / "agent-runs"
    for f in sorted(folder.glob("*.md")) if folder.is_dir() else []:
        text = f.read_text(encoding="utf-8", errors="replace")
        u = run_log_usage(text)
        if u is None:
            continue
        head = dict(re.findall(r"^- ([A-Za-z]+):[ \t]*(.*)$", text.split("\n## ", 1)[0], re.M))
        start, end = (agent_time(u.get(k, "")) for k in ("started", "ended"))
        lane = u.get("lane") or head.get("Lane", "")
        counts = [f"{k} {u[k]}" for k in ("lessons written", "pictures made", "redo tries", "rejected by self-check",
                                         "slots skipped") if u.get(k, "") not in ("", "0")]
        if u.get("quota before") or u.get("quota after"):
            counts.append(f'quota {u.get("quota before", "?")} -> {u.get("quota after", "?")}')
        elif u.get("quota"):
            counts.append(f'quota {u["quota"]}')
        row = dict.fromkeys(COLS, "")
        # A run log is the agent's text (merged, but written in its fork): every value is cut to a safe cell.
        row.update(task=agent_text(head.get("Task", "").strip("`"), 60), attempt=agent_text(f.stem, 80),
                   role=f"Gemini agent ({agent_text(lane, 20) or 'unknown lane'})",
                   model=agent_text(head.get("Model", "").strip("`"), 60), started=f"{start} UTC" if start else "",
                   minutes=minutes(start, end), paid_by=AGENT_PLAN, queue_min="n/a",
                   result=agent_text("; ".join(counts) or "no counts", 300), source=agent_text(f"agent-runs/{f.name}", 120))
        rows.append(row)
    return rows


def parse_log(text, task, rnd, source):
    """Rows from a RUN.log (or an attempt branch's HISTORY.md)."""
    rows, cur, attempt, fresh = [], None, "1", False

    def close(result=None):
        nonlocal cur
        if cur is not None:
            if result is not None and not cur["result"]:
                cur["result"] = result
            rows.append(cur)
        cur = None

    def new(role, model, started):
        nonlocal cur
        close()
        cur = dict.fromkeys(COLS, "")
        cur.update(task=task, round=rnd, attempt=attempt, role=role, model=model, started=started,
                   paid_by=paid_by(model), source=source)

    pending = []  # finished runs of this attempt still waiting for the attempt's checks result
    for line in text.splitlines():
        if m := re.match(r"## Round \d+, attempt (\d+)(?:, (fresh tester pass)|, builder (\d+))?", line):
            close(); pending.clear()
            attempt, fresh = m.group(1), bool(m.group(2))
            if m.group(3):  # a split task (scripts/split-build.sh): several builders in one round
                attempt += f" (builder {m.group(3)})"
            if fresh:
                attempt += " (fresh pass)"
        elif m := re.match(r"Worker: (\S+)\s+Model: (\S+)\s+Started( on GitHub)?: (\S+ \S+)", line):
            model = m.group(2) if m.group(1) != "agy" else f"agy {m.group(2)}"
            # The stronger model's attempt: attempt 4 before 18 December 2026, attempt 3 (Grok 4.7) from then on.
            strong = attempt.startswith("4") or "grok" in model or model.endswith("v4-pro")
            role = "worker (stronger model)" if strong else "worker"
            new(role, model, m.group(4) + (" UTC" if m.group(3) else " PC time"))
            if m.group(1) == "agy":
                cur["paid_by"] = "Gemini plan"
        elif m := re.match(r"Senior tester( \(fixing\))?: \S+\s+Model: (\S+)\s+Started on GitHub: (\S+ \S+)", line):
            # The tester's fix step (the owner's rule, 20 December 2026): "Senior tester (fixing):".
            new("tester (fixing)" if m.group(1) else "fresh tester" if fresh else "tester", m.group(2), m.group(3) + " UTC")
        elif line.startswith("OpenCode usage:") and cur is not None:
            apply_usage(cur, line)
        elif (m := re.match(r"Finished(?: on GitHub)?: (\S+ \S+)( UTC)?\s+Exit code: (\d+)", line)) and cur is not None:
            cur["minutes"] = minutes(cur["started"][:16], m.group(1))
            cur["result"] = "finished" if m.group(3) == "0" else f"stopped (exit code {m.group(3)})"
            pending.append(cur)
            close()
        elif m := re.match(r"RESULT: (\w+)", line):
            close()
            for r in pending:  # the attempt's automatic checks, after its worker and tester
                if r["result"] == "finished":
                    r["result"] = f"finished; checks {m.group(1)}"
            pending.clear()
        elif m := re.match(r"Work by the reviewer of round (\d+).*Recorded: (\S+ \S+)", line):
            attempt = ""
            if "the review's own fix" in line:  # the owner's rule of 20 December 2026: tokens are on the review's row
                new("Opus reviewer's own fix", "claude-opus-5-5", m.group(2))
                cur["paid_by"], cur["result"] = "on the review's row", f"the round {m.group(1)} review's own fix, recorded as this round"
            else:
                new("Opus fixer", "claude-opus-5-5", m.group(2))
                cur["paid_by"], cur["result"] = "Claude (plan not recorded)", f"fix of round {m.group(1)}, recorded as this round"
        elif line.startswith("Run usage:") and cur is not None and cur["role"] == "Opus fixer":
            fill_claude(cur, kv(line))
    close()
    return rows


# Claude list prices per 1M tokens (Anthropic API, Opus 5.5 and 5.6, checked 22 Dec 2026): input, cache read,
# output. The plan or Duet credit pays, not these; they are for comparison. Claude Code saves nearly all new input to
# the one-hour cache, which costs twice the input price, so with a cache_read split the rest of the input is priced
# that way (checked against two sessions' own totals: 31.82 against 31.84 USD, 23.3 against 23.75). Without a split
# all input is priced at the plain input price: a guess, marked ~.
CLAUDE_PRICES = {"opus": (4.00, 0.20, 20.00), "sonnet": (2.00, 0.10, 10.00), "fable": (8.00, 0.20, 40.00)}
CACHE_WRITE = 2


def claude_list_price(row):
    m = (row.get("model") or "").lower()
    kind = next((k for k in CLAUDE_PRICES if f"claude-{k}" in m), None)
    if not kind or row.get("list_price_usd"):
        return
    def n(v):
        try:
            return float(str(v).replace("~", "").replace(",", ""))
        except ValueError:
            return None
    tin, tout, cr = n(row.get("tokens_in")), n(row.get("tokens_out")), n(row.get("cache_read"))
    if tin is None or tout is None:
        return
    pi, pc, po = CLAUDE_PRICES[kind]
    est = ((tin - (cr or 0)) * pi * (CACHE_WRITE if cr else 1) + (cr or 0) * pc + tout * po) / 1e6
    rough = cr is None or "~" in f'{row.get("tokens_in")}{row.get("tokens_out")}{row.get("cache_read")}'
    row["list_price_usd"] = f"{'~' if rough else ''}{est:.2f}"


# What a run was for (the owner's request of 22 December 2026: split the log, to see where the usage goes). New Claude
# rows carry one of these as their role (`wf.sh cost ... meter`); older rows are sorted by the role they were given.
CLAUDE_ACTIVITIES = ("project chat", "takeover", "task start", "following a build", "wake-up", "review", "fixes",
                     "records and merge", "workflow change", "side request")


def activity(row):
    """(who, what for) of a row."""
    role, model = row["role"].lower(), row["model"].lower()
    if "claude" not in model and not role.startswith("opus"):
        if role == "checks":
            return "GitHub", "checks"
        if role.startswith("gemini agent") or "gemini" in model or model.startswith("agy"):
            return "Gemini", "writing"
        return "OpenCode models", "building" if role.startswith("worker") else "testing"
    if role in CLAUDE_ACTIVITIES:
        return "Claude", role
    for words, name in ((("sharpening", "recheck", "starter"), "task start"), (("workflow change",), "workflow change"),
                        (("orchestrator",), "orchestrating (older rows, not split)"),
                        (("helper",), "one-off jobs (older rows, not split)"),
                        (("reviewer's own fix", "fixer"), "fixes"), (("review",), "review")):
        if any(w in role for w in words):
            return "Claude", name
    return "Claude", "other"


def fill_claude(row, u):
    row["model"] = u.get("model", row["model"])
    for k in ("tokens_in", "tokens_out", "cache_read", "minutes", "paid_by", "cost_usd", "result", "started", "queue_min"):
        if u.get(k):
            row[k] = u[k]


def review_row(path, task, rnd):
    text = path.read_text(encoding="utf-8", errors="replace")
    row = dict.fromkeys(COLS, "")
    v = re.findall(r"^VERDICT: (.+)$", text, re.M)
    row.update(task=task, round=rnd, attempt="", role="Opus reviewer", model="claude-opus-5-5",
               paid_by="Claude (plan not recorded)", result=v[-1].strip() if v else "no verdict", source="REVIEW.md")
    for line in text.splitlines():
        if line.startswith("Run usage:"):
            fill_claude(row, kv(line))
    return row


def git(*args, cwd):
    return subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, errors="replace").stdout


def running_history(repo, project, task, rnd):
    """HISTORY.md of the newest attempt branch of a round still on GitHub."""
    refs = git("ls-remote", "origin", f"refs/heads/cloud/{project}/{task}/r{rnd}-a*/start", cwd=repo).split()
    best = None
    for ref in refs[1::2]:
        if m := re.search(rf"/r{rnd}-a(\d+)([ft]?)/start$", ref):
            key = (int(m.group(1)), m.group(2) != "")
            if best is None or key > best[0]:
                best = (key, ref)
    if not best:
        return ""
    ref = best[1].replace("refs/heads/", "")
    subprocess.run(["git", "fetch", "-q", "origin", ref], cwd=repo, capture_output=True)
    return git("show", "FETCH_HEAD:.handoff/HISTORY.md", cwd=repo)


def iso(t):
    try:
        return datetime.strptime(t, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return None


def utc_minute(text):
    """A row's "YYYY-MM-DD HH:MM UTC" start, or None (PC time, "(logged)" and estimates are not starts)."""
    m = re.fullmatch(r"(\d{4}-\d\d-\d\d \d\d:\d\d) UTC", (text or "").strip())
    return datetime.strptime(m.group(1), "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc) if m else None


def gh_json(path):
    r = subprocess.run(["gh", "api", path], capture_output=True, text=True, errors="replace")
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[:200])
    return json.loads(r.stdout)


def repo_slug(repo):
    if os.environ.get("GITHUB_REPOSITORY"):
        return os.environ["GITHUB_REPOSITORY"]
    m = re.search(r"github\.com[:/]([^/]+/[^/]+?)(?:\.git)?/?$", git("remote", "get-url", "origin", cwd=repo).strip())
    return m.group(1) if m else ""


def github_jobs(pdir, repo, fetch):
    """Times of every job of the OpenCode round workflow, from GITHUB-JOBS.csv, refreshed from the API with --fetch."""
    path = pdir / "GITHUB-JOBS.csv"
    runs = {}
    if path.exists():
        with path.open(encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f):
                runs.setdefault(r["run_id"], []).append({c: r.get(c) or "" for c in JOB_COLS})
    if fetch:
        try:
            slug, page, listed = repo_slug(repo), 1, []
            while slug:
                d = gh_json(f"repos/{slug}/actions/workflows/opencode-round.yml/runs?per_page=100&page={page}")
                listed += d.get("workflow_runs", [])
                if len(d.get("workflow_runs", [])) < 100:
                    break
                page += 1
            for run in listed:
                rid = str(run["id"])
                if f"cloud/{pdir.name}/" not in (run.get("head_branch") or ""):
                    continue
                if any(j["job"] == "(run)" and j["completed"] for j in runs.get(rid, [])):
                    continue  # finished and already read
                jobs = gh_json(f"repos/{slug}/actions/runs/{rid}/jobs?per_page=100").get("jobs", [])
                rows = [dict(run_id=rid, branch=run["head_branch"], job=j["name"], created=j.get("created_at") or "",
                             started=j.get("started_at") or "", completed=j.get("completed_at") or "",
                             result=j.get("conclusion") or j.get("status") or "",
                             variant=checks_variant(j.get("steps")) if j["name"] == "checks" and j.get("completed_at") else "")
                        for j in jobs]
                done = run.get("status") == "completed"
                rows.append(dict(run_id=rid, branch=run["head_branch"], job="(run)", created=run.get("created_at") or "",
                                 started=run.get("run_started_at") or "", completed=(run.get("updated_at") or "") if done else "",
                                 result=run.get("conclusion") or run.get("status") or "", variant=""))
                runs[rid] = rows
            buf = io.StringIO()
            w = csv.DictWriter(buf, JOB_COLS, lineterminator="\n")
            w.writeheader()
            for rid in sorted(runs, key=int):
                w.writerows(runs[rid])
            path.write_text(buf.getvalue(), encoding="utf-8")
        except (RuntimeError, OSError, ValueError, KeyError) as e:
            print(f"GitHub job times not refreshed ({e}); using {path.name} as it is.", file=sys.stderr)
    jobs = []
    for rows in runs.values():
        for j in rows:
            m = re.fullmatch(rf"cloud/{re.escape(pdir.name)}/([^/]+)/r(\d+)(?:-p(\d+))?(?:-a(\d+)([ft]?))?/start", j["branch"])
            if not m or j["job"] == "(run)" or j["result"] == "skipped":
                continue
            att = (m.group(4) or "1") + (f" (builder {m.group(3)})" if m.group(3) else "")
            j = dict(j, task=m.group(1), round=m.group(2), attempt=att + ATTEMPT_KIND.get(m.group(5), ""),
                     t_created=iso(j["created"]), t_started=iso(j["started"]), t_completed=iso(j["completed"]))
            if j["t_started"] and j["t_created"]:
                j["queue_min"] = f'{max(0.0, (j["t_started"] - j["t_created"]).total_seconds()) / 60:.1f}'
                jobs.append(j)
    return jobs


def add_job_times(rows, jobs, tasks):
    """Queue wait for worker and tester rows; a row for every checks job.

    A run is matched to the job of its task and round that started last before it (setup takes a few minutes). The
    attempt is not compared: the last attempt's lines in a RUN.log follow the earlier attempt's heading, so they carry
    its number; a matched row takes the attempt of its GitHub branch, which is the right one."""
    used = set()
    for r in rows:
        name = "worker" if r["role"].startswith("worker") else "tester" if r["role"] in TESTER_ROLES else ""
        start = utc_minute(r["started"])
        if not name or not start:
            continue
        cands = [j for j in jobs if j["job"] == name and id(j) not in used and (j["task"], j["round"])
                 == (r["task"], r["round"]) and start - timedelta(minutes=30) <= j["t_started"] <= start + timedelta(minutes=2)]
        if cands:
            j = max(cands, key=lambda j: j["t_started"])
            used.add(id(j))
            r["queue_min"], r["attempt"] = j["queue_min"], j["attempt"]
    for j in jobs:
        if j["job"] != "checks" or j["task"] not in tasks:
            continue
        row = dict.fromkeys(COLS, "")
        row.update(task=j["task"], round=j["round"], attempt=j["attempt"], role="checks",
                   started=j["t_started"].strftime("%Y-%m-%d %H:%M UTC"), queue_min=j["queue_min"],
                   paid_by="GitHub Actions (free, public repo)", source="GitHub Actions API",
                   result=f'checks {j["result"]} ({j.get("variant") or "full"})' if j["t_completed"] else "running",
                   minutes=str(int((j["t_completed"] - j["t_started"]).total_seconds() // 60)) if j["t_completed"] else "")
        rows.append(row)


def added_at(repo, path):
    """When the newest commit that added this file was made (None in a shallow clone or for a missing file)."""
    out = git("log", "-1", "--diff-filter=A", "--format=%ct", "--", str(path), cwd=repo).strip()
    return datetime.fromtimestamp(int(out), timezone.utc) if out.isdigit() else None


def add_claude_waits(rows, pdir, repo):
    """Queue wait of Opus reviews and fixes, from git history on main."""
    if git("rev-parse", "--is-shallow-repository", cwd=repo).strip() != "false":
        return
    for r in rows:
        if r["role"] not in ("Opus reviewer", "Opus fixer") or not r["round"].isdigit():
            continue
        rdir = pdir / "tasks" / r["task"] / f'round-{r["round"]}'
        if r["role"] == "Opus reviewer":
            ready, end = added_at(repo, rdir / "REVIEW-REQUEST.md"), added_at(repo, rdir / "REVIEW.md")
        else:
            m = re.search(r"fix of round (\d+)", r["result"])
            prev = m.group(1) if m else str(int(r["round"]) - 1)
            ready, end = added_at(repo, rdir.parent / f"round-{prev}" / "REVIEW.md"), added_at(repo, rdir / "RUN.log")
        start, est = utc_minute(r["started"]), ""
        if not start and end:
            try:
                mins = float(str(r["minutes"]).replace("~", ""))
            except ValueError:
                continue
            start, est = end - timedelta(minutes=mins), "~"
        # An estimated start before the round was ready means the reported minutes ran long: it began at once (~0).
        if ready and start and (est or start >= ready - timedelta(minutes=1)):
            r["queue_min"] = f"{est}{max(0.0, (start - ready).total_seconds()) / 60:.0f}"


TEST_CASE = re.compile(r"^[+-]\s*(?:it|test)(?:\.(?:only|skip|fixme|todo|concurrent))?\s*\(")


def round_tests(repo, product, task, commit):
    """(worker or fixer tests, tester tests) added by one round's commit, or None if the commit is not here."""
    if not commit or subprocess.run(["git", "cat-file", "-e", f"{commit}^{{commit}}"], cwd=repo, capture_output=True).returncode:
        return None
    parents = git("rev-list", "--parents", "-n1", commit, cwd=repo).split()[1:]
    if not parents:
        return None
    files = git("diff", "--name-only", parents[0], commit, "--", product, cwd=repo).split("\n")
    if len(parents) > 1:  # a merge with main: only files that are not just main's version
        own = set(git("diff", "--name-only", parents[1], commit, "--", product, cwd=repo).split("\n"))
        files = [f for f in files if f in own]
    senior = f"{product}/tests/unit/senior/{task}/"
    worker = tester = 0
    for f in files:
        if not f or not (f.startswith(f"{product}/tests/") or re.search(r"\.(test|spec)\.[cm]?[jt]sx?$", f)):
            continue
        n = 0
        for line in git("diff", "-U0", parents[0], commit, "--", f, cwd=repo).splitlines():
            if not line.startswith(("+++", "---")) and TEST_CASE.match(line):
                n += 1 if line[0] == "+" else -1
        if f.startswith(senior):
            tester += max(0, n)
        else:
            worker += max(0, n)
    return worker, tester


def add_tests(rows, pdir, repo):
    product = str((pdir / "product").resolve().relative_to(repo.resolve()))
    for tdir in sorted(p for p in (pdir / "tasks").iterdir() if p.is_dir()):
        for rdir in tdir.glob("round-*"):
            ch = rdir / "CHANGES.md"
            m = re.search(r"Commit: `([0-9a-f]{7,40})`", ch.read_text(errors="replace")) if ch.exists() else None
            counts = round_tests(repo, product, tdir.name, m.group(1) if m else "")
            if counts is None:
                continue
            rnd = rdir.name.split("-")[1]
            mine = [r for r in rows if r["task"] == tdir.name and r["round"] == rnd]
            fixer = [r for r in mine if r["role"] in ("Opus fixer", "Opus reviewer's own fix")]
            workers = [r for r in mine if r["role"].startswith("worker")]
            testers = [r for r in mine if r["role"] in TESTER_ROLES]
            if fixer:
                fixer[-1]["tests_added"] = str(counts[0] + counts[1])
                continue
            if workers:
                workers[-1]["tests_added"] = str(counts[0])
            if testers:
                testers[-1]["tests_added"] = str(counts[1])
            elif workers and counts[1]:
                workers[-1]["tests_added"] = str(counts[0] + counts[1])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pdir = Path(sys.argv[1])
    fetch = "--fetch" in sys.argv[2:]
    repo = pdir.resolve().parent.parent
    rows = []
    for tdir in sorted(p for p in (pdir / "tasks").iterdir() if p.is_dir()):
        task = tdir.name
        state = (tdir / "state").read_text(errors="replace") if (tdir / "state").exists() else ""
        running = re.search(r'^STATUS="?github"?', state, re.M)
        cur_round = (re.search(r'^ROUND="?(\d+)', state, re.M) or [None, ""])[1]
        for rdir in sorted(tdir.glob("round-*"), key=lambda p: int(p.name.split("-")[1])):
            rnd = rdir.name.split("-")[1]
            log = rdir / "RUN.log"
            done = log.exists() and "OpenCode usage:" in log.read_text(encoding="utf-8", errors="replace")
            if running and rnd == cur_round and not done:
                if fetch:
                    rows += parse_log(running_history(repo, pdir.name, task, rnd), task, rnd, "running on GitHub")
            elif log.exists():
                rows += parse_log(log.read_text(encoding="utf-8", errors="replace"), task, rnd, "RUN.log")
            if (rdir / "REVIEW.md").exists():
                rows.append(review_row(rdir / "REVIEW.md", task, rnd))
    rows += agent_tester_rows(pdir)
    rows += agent_run_rows(pdir)
    ledger = pdir / "CLAUDE-RUNS.csv"
    if ledger.exists():
        with ledger.open(encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f):
                r = {c: (r.get(c) or "").strip() for c in COLS}
                # A line for a review or fix that is already listed fills in what that row lacks (tokens, plan, time).
                same = [x for x in rows if r["role"] in ("Opus reviewer", "Opus fixer") and x["task"] == r["task"]
                        and x["round"] == r["round"] and x["role"] == r["role"]]
                if same:
                    for c in COLS:
                        if r[c] and c not in ("task", "round", "role", "source"):
                            same[0][c] = r[c]
                    same[0]["source"] += " + CLAUDE-RUNS.csv"
                else:
                    rows.append(r | {"source": r["source"] or "CLAUDE-RUNS.csv"})
    add_job_times(rows, github_jobs(pdir, repo, fetch), {p.name for p in (pdir / "tasks").iterdir() if p.is_dir()})
    add_claude_waits(rows, pdir, repo)
    for r in rows:
        claude_list_price(r)
    rows.sort(key=lambda r: (r["task"], int(r["round"] or 0), r["started"]))
    add_tests(rows, pdir, repo)
    # Empty restarts (a run that stopped at once, 0 tokens) add nothing but noise: keep them, they show stalls.
    rows.sort(key=lambda r: (r["task"], int(r["round"] or 0), r["started"]))

    for r in rows:
        r["activity"] = ": ".join(activity(r))
    buf = io.StringIO()
    w = csv.DictWriter(buf, COLS, lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    (pdir / "COSTS.csv").write_text(buf.getvalue(), encoding="utf-8")

    def num(v):
        try:
            return float(str(v).replace("~", "").replace(",", "").replace("$", ""))
        except ValueError:
            return 0.0

    out = ["# Cost of every run", "",
           "Made by `scripts/costs.py` (see its top for where each number comes from); the data is in `COSTS.csv`.",
           "Tokens in = fresh + cached input; tokens out = output + reasoning. \"Cost\" is what the provider charged;",
           "plans that show no price leave it empty and name the plan. \"List price\" is the DeepSeek list price of the",
           "same tokens at the peak price, for comparison (DeepSeek charges half off-peak). Times: GitHub runs in UTC.",
           "For Claude runs it is the Anthropic API list price (Opus: $8 per 1M new input, saved to the one-hour cache,",
           "$0.20 cached, $20 output); the Claude plan or Duet credit pays, not this. \"~\" marks an estimate; rows with",
           "no cached-input split price all input at $4 and can be far off, too high or too low.",
           "\"Min\" is a step's running time; \"Wait\" is how long it waited before it started: for GitHub jobs, from being",
           "queued (once the jobs it needs ended) to starting; for Opus reviews and fixes, from the round being ready (review",
           "request, or the review asking for changes) to the start, ~ when the start is worked out from the end and minutes.",
           "Empty where it cannot be measured (rounds on the owner's computer, Opus runs with no minutes). The \"checks\" rows",
           "are the checks job on GitHub; its result says which ran: full (whole suite plus all browser tests), quick (after",
           "a fresh tester pass that added only tests: typecheck, lint and those tests) or quick, then full (the quick failed).",
           "\"tester (fixing)\" is the senior tester fixing a failed build (the owner's rule of 20 December 2026; no second worker try).",
           "\"Tests\" counts new it()/test() cases",
           "in the round's own commit: the senior tester's (tests/unit/senior/<task>/), the worker's (the rest), or the Opus",
           "fixer's in a round made by the reviewer. Empty for rounds still running or older than this repository.",
           "", "## Where the usage goes", "",
           "What every run was for, the most expensive first. \"List price\" is what the tokens would cost at API prices, so",
           "that plans and credits can be compared; it is not a bill. \"No numbers\" counts runs whose tokens nobody recorded:",
           "they are missing from the sums. A Claude review that fixes what it finds counts as review.", "",
           "| Who | What for | Runs | No numbers | Tokens in | of which cached | Tokens out | List price ($) | Share |",
           "|---|---|---|---|---|---|---|---|---|"]
    groups = {}
    for r in rows:
        g = groups.setdefault(activity(r), [0, 0, 0, 0, 0, 0.0])
        g[0] += 1; g[1] += not num(r["tokens_in"]) and r["role"] != "checks"
        g[2] += int(num(r["tokens_in"])); g[3] += int(num(r["cache_read"])); g[4] += int(num(r["tokens_out"]))
        g[5] += num(r["list_price_usd"])
    whole = sum(g[5] for g in groups.values()) or 1
    for (who, what), g in sorted(groups.items(), key=lambda x: -x[1][5]):
        out.append(f"| {who} | {what} | {g[0]} | {g[1]} | {g[2]:,} | {g[3]:,} | {g[4]:,} | {g[5]:.2f} | {100 * g[5] / whole:.0f}% |")
    out += ["", "## Totals per task", "",
           "| Task | Runs | Tokens in | Tokens out | Cost charged ($) | DeepSeek list price ($) | Minutes | Checks minutes "
           "| Queue wait (min) | Worker tests | Tester tests | Fixer tests | Paid by |",
           "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    tasks = {}
    for r in rows:
        t = tasks.setdefault(r["task"], [0, 0, 0, 0.0, 0.0, 0, set(), 0, 0.0, 0, 0, 0])
        if r["tests_added"]:
            k = 9 if r["role"].startswith("worker") else 10 if "tester" in r["role"] else 11
            t[k] += int(num(r["tests_added"]))
        t[0] += 1; t[1] += int(num(r["tokens_in"])); t[2] += int(num(r["tokens_out"]))
        t[3] += num(r["cost_usd"]); t[4] += num(r["list_price_usd"]); t[5] += int(num(r["minutes"]))
        if r["role"] == "checks":
            t[7] += int(num(r["minutes"]))
        t[8] += num(r["queue_min"])
        if r["paid_by"]:
            t[6].add(r["paid_by"])
    for task, t in tasks.items():
        out.append(f"| {task} | {t[0]} | {t[1]:,} | {t[2]:,} | {t[3]:.2f} | {t[4]:.2f} | {t[5]} | {t[7]} | {t[8]:.0f} | {t[9]} | {t[10]} | {t[11]} "
                   f"| {', '.join(sorted(t[6]))} |")
    out += ["", "## Every run", "",
            "| Task | Round | Attempt | Role | Model | Started | Min | Wait (min) | Tests | Tokens in | Tokens out | Cost ($) | Paid by "
            "| List price ($) | Result |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        out.append(f'| {r["task"]} | {r["round"]} | {r["attempt"]} | {r["role"]} | {r["model"]} | {r["started"]} | '
                   f'{r["minutes"]} | {r["queue_min"]} | {r["tests_added"]} | {r["tokens_in"]} | {r["tokens_out"]} | {r["cost_usd"]} | {r["paid_by"]} | '
                   f'{r["list_price_usd"]} | {r["result"]} |')
    (pdir / "COSTS.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"Costs: {len(rows)} runs written to {pdir.name}/COSTS.csv and COSTS.md")


if __name__ == "__main__":
    main()
