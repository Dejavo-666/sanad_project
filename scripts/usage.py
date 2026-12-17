"""Builds projects/<name>/USAGE.md from every round's RUN.log: time and Gemini allowance per worker round.

    python scripts/usage.py <project folder> [<task> <round>]

With a task and round, also prints that round's line, so the orchestrator can pass it on.
Called by wf.sh at the end of every round; safe to run by hand at any time (it rewrites the whole file).
"""
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

LOCAL = datetime.now().astimezone().tzinfo  # this computer's time zone


def local(text, utc=False):
    t = datetime.strptime(text, "%Y-%m-%d %H:%M")
    if utc:
        t = t.replace(tzinfo=timezone.utc).astimezone(LOCAL).replace(tzinfo=None)
    return t


def reading(lines, start):
    """Weekly and five-hour % left from the two lines after 'Gemini quota before/after:'."""
    week = hour = None
    for line in lines[start + 1:start + 4]:
        m = re.search(r"(Weekly|Five Hour) Limit Remaining\s+(\d+)%", line)
        if m:
            if m.group(1) == "Weekly":
                week = int(m.group(2))
            else:
                hour = int(m.group(2))
    return week, hour


def parse(log, task, rnd):
    text = log.read_text(encoding="utf-8", errors="replace")
    lines = text.splitlines()
    r = {"task": task, "round": rnd, "worker": "", "who": "worker", "start": None, "end": None,
         "wb": None, "wa": None, "hb": None, "ha": None, "result": "", "gemini": False, "oc": [0, 0, 0, 0.0, False]}
    for i, line in enumerate(lines):
        if m := re.match(r"Worker: (\S+)\s+Model: (\S+)\s+Started: (\S+ \S+)$", line):
            r["worker"] = f"{m.group(1)} {m.group(2)}"; r["start"] = local(m.group(3)); r["gemini"] = m.group(1) == "agy"
        elif m := re.match(r"Worker: (\S+)\s+Model: (\S+)\s+Started on GitHub: (\S+ \S+) UTC", line):
            r["worker"] = f"{m.group(1)} {m.group(2)} (GitHub)"; r["start"] = local(m.group(3), utc=True)
        elif m := re.match(r"Work by the reviewer of round (\d+).*Recorded: (\S+ \S+)", line):
            r["worker"] = "cloud reviewer (Claude)"; r["who"] = "reviewer fix"
            r["start"] = r["end"] = local(m.group(2)); r["result"] = "ok"
        elif line.startswith("Gemini quota before:"):
            r["wb"], r["hb"] = reading(lines, i)
        elif line.startswith("Gemini quota after:"):
            r["wa"], r["ha"] = reading(lines, i)  # the last reading wins
        elif m := re.match(r"Finished(?: on GitHub)?: (\S+ \S+)( UTC)?\s+Exit code: (\d+)", line):
            r["end"] = local(m.group(1), utc=bool(m.group(2)))
            r["result"] = "ok" if m.group(3) == "0" else f"exit code {m.group(3)}"
        elif line.startswith("OpenCode usage:"):
            # one line per OpenCode run (worker attempt or tester): runs, all tokens, fresh tokens, cost
            kv = dict(x.split("=", 1) for x in line[15:].split() if "=" in x)
            oc = r["oc"]
            oc[0] += 1
            oc[1] += int(kv.get("total", 0))
            oc[2] += int(kv.get("input", 0)) + int(kv.get("output", 0)) + int(kv.get("reasoning", 0))
            try:
                oc[3] += float(kv.get("cost_usd", ""))
                oc[4] = True
            except ValueError:
                pass
        elif line.startswith("FAILED:"):
            r["result"] = "failed: " + line[7:].strip()
    if re.search(r"quota reached|RESOURCE_EXHAUSTED", text):
        r["result"] = (r["result"] + "; " if r["result"] else "") + "Gemini limit hit"
    if not r["result"]:
        r["result"] = "not finished"
    return r


def pct(a, b):
    return f"{a} → {b}" if a is not None and b is not None else ""


def used(a, b):
    return b is not None and a is not None and a - b


def row(r, rounds):
    mins = int((r["end"] - r["start"]).total_seconds() // 60) if r["start"] and r["end"] else ""
    others = [f'{o["task"][:2]} r{o["round"]}' for o in rounds
              if o is not r and o["start"] and o["end"] and r["start"] and r["end"]
              and o["start"] < r["end"] and r["start"] < o["end"] and o["who"] == "worker"]
    if r["gemini"]:
        wk, hr = pct(r["wb"], r["wa"]), pct(r["hb"], r["ha"])
        wu, hu = used(r["wb"], r["wa"]), used(r["hb"], r["ha"])
        wu = "" if wu is False else f"{wu}%"
        hu = "" if hu is False else f"{hu}%"
    else:
        wk = hr = wu = hu = "no Gemini"
    start = r["start"].strftime("%d %b %H:%M") if r["start"] else ""
    end = r["end"].strftime("%H:%M") if r["end"] else ""
    return (f'| {r["task"]} | {r["round"]} | {r["worker"]} | {r["who"]} | {start} | {end} | {mins} | '
            f'{wk} | {hr} | {wu} | {hu} | {", ".join(others) or "none"} | {r["result"]} |')


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pdir = Path(sys.argv[1])
    rounds = []
    for log in sorted(pdir.glob("tasks/*/round-*/RUN.log")):
        task = log.parent.parent.name
        rnd = int(log.parent.name.split("-")[1])
        rounds.append(parse(log, task, rnd))
    rounds.sort(key=lambda r: (r["start"] or datetime.max, r["task"], r["round"]))
    out = ["# Usage per worker round", "",
           "Made by `scripts/usage.py` from every round's RUN.log, after each round. Times are this computer's time.",
           "Gemini columns show % **left** before → after, read from `agy usage`. Rounds that ran at the same time share",
           "one Gemini allowance, so their readings include each other's use (see \"Running at the same time\").",
           "OpenCode rounds use the owner's OpenCode Go plan, which this computer cannot read; reviewer fixes use Claude.", "",
           "| Task | Round | Worker and model | Done by | Start | End | Minutes | Gemini weekly left | Gemini 5-hour left "
           "| Weekly used | 5-hour used | Running at the same time | Result |",
           "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    out += [row(r, rounds) for r in rounds]
    out += ["", "## Totals per task", "",
            "Weekly Gemini % used, added up over the task's rounds. Shared readings are counted for each task that ran,",
            "so the column adds up to more than the real total.", "",
            "| Task | Gemini rounds | Gemini minutes | Weekly used | Other rounds |", "|---|---|---|---|---|"]
    tasks = {}
    for r in rounds:
        t = tasks.setdefault(r["task"], [0, 0, 0, 0])
        if r["gemini"]:
            t[0] += 1
            if r["start"] and r["end"]:
                t[1] += int((r["end"] - r["start"]).total_seconds() // 60)
            u = used(r["wb"], r["wa"])
            t[2] += u if u else 0
        else:
            t[3] += 1
    for name in sorted(tasks):
        g, m, w, o = tasks[name]
        out.append(f"| {name} | {g} | {m} | {w}% | {o} |")
    out += ["", "## OpenCode tokens per task", "",
            "Added up from the \"OpenCode usage:\" line each OpenCode run (worker attempt or tester) writes, from 16 December 2026",
            "on; older rounds have none. \"All tokens\" includes the cached context the model re-reads at every step;",
            "\"New tokens\" is input + output + reasoning only. Cost is OpenCode's own figure; on the Go plan it may be 0,",
            "because use is counted against the plan's allowance instead.", "",
            "| Task | OpenCode runs | All tokens | New tokens | Cost reported (USD) |", "|---|---|---|---|---|"]
    oc_tasks = {}
    for r in rounds:
        t = oc_tasks.setdefault(r["task"], [0, 0, 0, 0.0, False])
        for i in range(4):
            t[i] += r["oc"][i]
        t[4] = t[4] or r["oc"][4]
    for name in sorted(oc_tasks):
        n, a, f, c, seen = oc_tasks[name]
        if n:
            out.append(f"| {name} | {n} | {a:,} | {f:,} | {c:.4f} |" if seen else f"| {name} | {n} | {a:,} | {f:,} | not reported |")
    (pdir / "USAGE.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    if len(sys.argv) == 4:
        for r in rounds:
            if r["task"] == sys.argv[2] and str(r["round"]) == sys.argv[3]:
                oc = r["oc"]
                extra = (f' OpenCode: {oc[0]} runs, {oc[1]:,} tokens ({oc[2]:,} new), cost '
                         + (f"${oc[3]:.4f}" if oc[4] else "not reported")) if oc[0] else ""
                print("Usage: " + row(r, rounds) + extra)


if __name__ == "__main__":
    main()
