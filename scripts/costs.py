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
- Gemini rounds on the owner's computer: time only; Gemini shows % of the plan, not tokens (see USAGE.md).

tokens_in = fresh input + cached input; tokens_out = output + reasoning. cost_usd is what the provider charged;
a plan that reports no price (OpenCode Go, Gemini, Claude plan, Duet credit) leaves it empty and names the plan in
paid_by. list_price_usd is what a DeepSeek run would cost at DeepSeek's own list prices (peak), for comparison.
"""
import csv
import io
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

COLS = ["task", "round", "attempt", "role", "model", "started", "minutes", "tokens_in", "tokens_out",
        "cache_read", "cost_usd", "paid_by", "list_price_usd", "result", "source"]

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
        if m := re.match(r"## Round \d+, attempt (\d+)(, fresh tester pass)?", line):
            close(); pending.clear()
            attempt, fresh = m.group(1), bool(m.group(2))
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
        elif m := re.match(r"Senior tester: \S+\s+Model: (\S+)\s+Started on GitHub: (\S+ \S+)", line):
            new("fresh tester" if fresh else "tester", m.group(1), m.group(2) + " UTC")
        elif line.startswith("OpenCode usage:") and cur is not None:
            u = kv(line)
            n = lambda k: int(u.get(k, 0) or 0)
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
            new("Opus fixer", "claude-opus-5-5", m.group(2))
            cur["paid_by"], cur["result"] = "Claude (plan not recorded)", f"fix of round {m.group(1)}, recorded as this round"
        elif line.startswith("Run usage:") and cur is not None and cur["role"] == "Opus fixer":
            fill_claude(cur, kv(line))
    close()
    return rows


def fill_claude(row, u):
    row["model"] = u.get("model", row["model"])
    for k in ("tokens_in", "tokens_out", "minutes", "paid_by", "cost_usd", "result"):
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
        if m := re.search(rf"/r{rnd}-a(\d+)(f?)/start$", ref):
            key = (int(m.group(1)), m.group(2) == "f")
            if best is None or key > best[0]:
                best = (key, ref)
    if not best:
        return ""
    ref = best[1].replace("refs/heads/", "")
    subprocess.run(["git", "fetch", "-q", "origin", ref], cwd=repo, capture_output=True)
    return git("show", "FETCH_HEAD:.handoff/HISTORY.md", cwd=repo)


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
    # Empty restarts (a run that stopped at once, 0 tokens) add nothing but noise: keep them, they show stalls.
    rows.sort(key=lambda r: (r["task"], int(r["round"] or 0), r["started"]))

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
           "same tokens at the peak price, for comparison (DeepSeek charges half off-peak). Times: GitHub runs in UTC.", "", "## Totals per task", "",
           "| Task | Runs | Tokens in | Tokens out | Cost charged ($) | DeepSeek list price ($) | Minutes | Paid by |",
           "|---|---|---|---|---|---|---|---|"]
    tasks = {}
    for r in rows:
        t = tasks.setdefault(r["task"], [0, 0, 0, 0.0, 0.0, 0, set()])
        t[0] += 1; t[1] += int(num(r["tokens_in"])); t[2] += int(num(r["tokens_out"]))
        t[3] += num(r["cost_usd"]); t[4] += num(r["list_price_usd"]); t[5] += int(num(r["minutes"]))
        if r["paid_by"]:
            t[6].add(r["paid_by"])
    for task, t in tasks.items():
        out.append(f"| {task} | {t[0]} | {t[1]:,} | {t[2]:,} | {t[3]:.2f} | {t[4]:.2f} | {t[5]} | {', '.join(sorted(t[6]))} |")
    out += ["", "## Every run", "",
            "| Task | Round | Attempt | Role | Model | Started | Min | Tokens in | Tokens out | Cost ($) | Paid by "
            "| List price ($) | Result |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        out.append(f'| {r["task"]} | {r["round"]} | {r["attempt"]} | {r["role"]} | {r["model"]} | {r["started"]} | '
                   f'{r["minutes"]} | {r["tokens_in"]} | {r["tokens_out"]} | {r["cost_usd"]} | {r["paid_by"]} | '
                   f'{r["list_price_usd"]} | {r["result"]} |')
    (pdir / "COSTS.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"Costs: {len(rows)} runs written to {pdir.name}/COSTS.csv and COSTS.md")


if __name__ == "__main__":
    main()
