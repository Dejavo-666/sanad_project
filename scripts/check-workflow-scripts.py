#!/usr/bin/env python3
"""Checks the shell syntax of every bash step in .github/workflows/*.yml (bash -n), so a stray quote is caught here,
not on GitHub halfway through a step. GitHub's ${{ ... }} expressions are replaced with a plain word first.
Usage: check-workflow-scripts.py [repo root]. Exit code 1 if any step has a syntax error. Runs in scripts/selftest.sh."""
import glob, os, re, subprocess, sys, tempfile

try:
    import yaml
except ImportError:  # no PyYAML (some computers): read the "run: |" blocks by their indentation instead
    yaml = None


def steps_without_yaml(text):
    """Yields (job, step number, name, shell, script) for every block-scalar run: step, by indentation."""
    lines = text.splitlines(); job = "?"; n = 0; name = None; shell = None
    for k, line in enumerate(lines):
        m = re.match(r"^  ([A-Za-z0-9_-]+):\s*$", line)
        if m:
            job, n = m.group(1), 0
        if re.match(r"^\s+- ", line):
            n += 1; name = None; shell = None
        m = re.match(r"^\s+(?:- )?name:\s*(.*)$", line)
        if m:
            name = m.group(1)
        m = re.match(r"^\s+(?:- )?shell:\s*(.*)$", line)
        if m:
            shell = m.group(1)
        m = re.match(r"^(\s+)(?:- )?run:\s*\|[-+]?\s*$", line)
        if m:
            body, ind = [], None
            for nxt in lines[k + 1:]:
                if nxt.strip() == "":
                    body.append(""); continue
                cur = len(nxt) - len(nxt.lstrip())
                if ind is None:
                    ind = cur
                if cur < ind:
                    break
                body.append(nxt[ind:])
            yield job, n, name, shell, "\n".join(body) + "\n"

root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
files = sorted(glob.glob(os.path.join(root, ".github", "workflows", "*.yml")))
bad = checked = 0
for path in files:
    with open(path, encoding="utf-8") as f:
        text = f.read()
    if yaml is None:
        found = list(steps_without_yaml(text))
    else:
        found = []
        wf = yaml.safe_load(text) or {}
        wf_shell = ((wf.get("defaults") or {}).get("run") or {}).get("shell")
        for job_id, job in (wf.get("jobs") or {}).items():
            job_shell = ((job.get("defaults") or {}).get("run") or {}).get("shell") or wf_shell
            for i, step in enumerate(job.get("steps") or [], 1):
                if isinstance(step.get("run"), str):
                    found.append((job_id, i, step.get("name"), step.get("shell") or job_shell, step["run"]))
    for job_id, i, name, shell, run in found:
        if not str(shell or "bash").split()[0].endswith("bash"):
            continue
        script = re.sub(r"\$\{\{.*?\}\}", "WF_EXPR", run, flags=re.S)
        with tempfile.NamedTemporaryFile("w", suffix=".sh", delete=False) as t:
            t.write(script)
        r = subprocess.run(["bash", "-n", t.name], capture_output=True, text=True)
        os.unlink(t.name)
        checked += 1
        if r.returncode != 0:
            bad += 1
            where = f"{os.path.basename(path)} job {job_id}, step {i} ({name or 'unnamed'})"
            print(f"SYNTAX ERROR in {where}:\n" + r.stderr.replace(t.name, "script").rstrip())
print(f"Checked {checked} bash steps in {len(files)} workflows: {bad} with syntax errors.")
sys.exit(1 if bad or not checked else 0)
