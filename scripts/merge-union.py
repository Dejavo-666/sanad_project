#!/usr/bin/env python3
"""Combines the two files that two lesson sets always both change (the owner's yes of 22 December 2026).

    python3 -I scripts/merge-union.py runs|practicals <base> <main's file> <the lesson set's file> <output>

runs        projects/<p>/AGENT-RUNS.md: main's file, plus the table rows the lesson set added.
practicals  content/academy/practicals.json: main's list, plus the practicals the lesson set added, and its changes to
            practicals that main did not change. The same id changed on both sides in different ways is not guessed.
Anything else that differs (text around the table, other fields, a removed row) is refused with exit code 1 and one line
that says what: then a person or Claude decides. Nothing is written in that case.
"""
import json
import sys


def stop(why):
    sys.exit(why)


def read(path):
    with open(path, encoding="utf-8", newline="") as f:
        return f.read()


def merge_runs(base, ours, theirs):
    def split(text):
        lines = text.rstrip("\n").split("\n")
        rows = [n for n, line in enumerate(lines) if line.startswith("|")]
        if not rows or rows != list(range(rows[0], len(lines))) or len(rows) < 2:
            stop("AGENT-RUNS.md does not end with one table")
        return lines[:rows[0] + 2], lines[rows[0] + 2:]
    (bh, br), (oh, orows), (th, trows) = split(base), split(ours), split(theirs)
    if th != bh and th != oh:
        stop("the lesson set changed the text above the table in AGENT-RUNS.md")
    if [r for r in br if r not in trows]:
        stop("the lesson set changed or removed an older row in AGENT-RUNS.md")
    added = [r for r in trows if r not in br and r not in orows]
    return "\n".join(oh + orows + added) + "\n"


def merge_practicals(base, ours, theirs):
    def load(text, which):
        d = json.loads(text)
        items = d.get("practicals")
        if not isinstance(items, list) or any(not isinstance(i, dict) or not i.get("id") for i in items):
            stop("practicals.json (%s) is not a list of practicals with ids" % which)
        by = {i["id"]: i for i in items}
        if len(by) != len(items):
            stop("practicals.json (%s) has the same id twice" % which)
        return {k: v for k, v in d.items() if k != "practicals"}, by, d
    (brest, b, _), (orest, o, whole), (trest, t, _) = load(base, "before"), load(ours, "main"), load(theirs, "lesson set")
    if trest != brest and trest != orest:
        stop("the lesson set changed something other than the practicals in practicals.json")
    out = dict(o)
    for i in list(b) + [i for i in t if i not in b]:
        was, mine, new = b.get(i), o.get(i), t.get(i)
        if new == was or new == mine:
            continue
        if mine != was:
            stop("practical %s was changed on main and in the lesson set in different ways" % i)
        if new is None:
            del out[i]
        else:
            out[i] = new
    whole["practicals"] = list(out.values())
    return json.dumps(whole, indent=2, ensure_ascii=False) + "\n"


def main():
    if len(sys.argv) != 6 or sys.argv[1] not in ("runs", "practicals"):
        stop(__doc__)
    try:
        text = (merge_runs if sys.argv[1] == "runs" else merge_practicals)(*(read(p) for p in sys.argv[2:5]))
    except ValueError as e:
        stop("not valid JSON: %s" % e)
    with open(sys.argv[5], "w", encoding="utf-8", newline="") as f:
        f.write(text)


main()
