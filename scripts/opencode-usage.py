"""Adds up the token use (and cost, if OpenCode reports one) of one OpenCode run.

    python3 scripts/opencode-usage.py <run>.steps.jsonl

Reads the JSON events that `opencode run --format json` writes: every step_finish event carries that model
call's tokens and cost. Prints one line, starting with "OpenCode usage:", that usage.py adds up per task.
Reads only the run's own log, never any saved key (the owner's rule).
"""
import json
import sys

steps = inp = out = reasoning = cread = cwrite = 0
cost = 0.0
cost_seen = False
with open(sys.argv[1], encoding="utf-8", errors="replace") as f:
    for line in f:
        try:
            e = json.loads(line)
        except ValueError:
            continue
        part = e.get("part") or {}
        if e.get("type") != "step_finish" and part.get("type") != "step-finish":
            continue
        t = part.get("tokens") or e.get("tokens") or {}
        steps += 1
        inp += int(t.get("input") or 0)
        out += int(t.get("output") or 0)
        reasoning += int(t.get("reasoning") or 0)
        c = t.get("cache") or {}
        cread += int(c.get("read") or 0)
        cwrite += int(c.get("write") or 0)
        v = part.get("cost", e.get("cost"))
        if isinstance(v, (int, float)):
            cost_seen = True
            cost += v
total = inp + out + reasoning + cread + cwrite
money = f"{cost:.4f}" if cost_seen and cost > 0 else ("0 (plan reports no price)" if cost_seen else "not reported")
print(f"OpenCode usage: steps={steps} input={inp} output={out} reasoning={reasoning} "
      f"cache_read={cread} cache_write={cwrite} total={total} cost_usd={money}")
