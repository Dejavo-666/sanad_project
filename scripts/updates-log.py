"""Keeps <project>/UPDATES.md: small updates that went to GitHub without asking the owner first (their request of
22 December 2026: such updates may go through, and are kept in a separate log they can open).

    python3 -I scripts/updates-log.py <project folder> <owner/repository>

Runs on GitHub after every push to main (.github/workflows/updates-log.yml), with no model. It adds the commits that
Claude conversations made (author sanad-bot) and that the log does not have yet, newest first. Left out: app code (it
goes through a task or a review, and is reported in the chat), merges, and what the scripts write themselves (costs,
status, the orchestrator lock). The text comes from the commit message: a "What:" and a "Why:" line in plain words, or
else its first line and first paragraph. Entries already in the log are never changed, so they may be corrected by hand.
"""
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

FIRST = "72284a1a"  # the log starts with this commit
AUTHOR = "sanad-bot"
SCRIPTED = re.compile(r"orchestrator: |cost of every run rebuilt|summary page rebuilt|costs and status rebuilt")
MARK = "<!-- new updates go below this line -->"
HEAD = f"""# Small updates made without asking first

Notes, the cost log and the way the work is organised. App code is never in this list: it goes through a task or a
review. A script on GitHub fills it (`scripts/updates-log.py`), newest first, times in UTC.

{MARK}
"""


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stdout


def plain(text):
    """One line of text that cannot break the page."""
    return re.sub(r"\s+", " ", re.sub(r"[<>\[\]|\x00-\x1f]", " ", text)).strip()[:500]


def sentence(text):
    return text if not text or text[-1] in ".!?" else text + "."


def kinds(files):
    out = []
    for f in files:
        name = f.rsplit("/", 1)[-1]
        if name.startswith(("COSTS", "CLAUDE-RUNS", "CLAUDE-METER", "USAGE", "GITHUB-JOBS")):
            k = "Cost log"
        elif f.startswith(("scripts/", ".github/", ".claude/", ".agents/", "templates/")) or name in ("CLAUDE.md", "workflow.conf"):
            k = "Workflow"
        elif "/tasks/" in f:
            k = "Task files"
        else:
            k = "Notes"
        if k not in out:
            out.append(k)
    return ", ".join(sorted(out, key=["Notes", "Task files", "Workflow", "Cost log"].index))


def entry(sha, when, message, files, slug):
    first, _, body = message.partition("\n")
    body = "\n".join(l for l in body.splitlines() if not re.match(r"(Co-Authored-By|Claude-Session):", l))
    said = {k: plain(m.group(1)) for k in ("What", "Why") if (m := re.search(rf"^{k}: *(.+(?:\n(?!\n|What:|Why:).+)*)", body, re.M))}
    what = said.get("What") or plain(re.sub(r"^\[[^\]]*\] *", "", first))
    rest = plain(body.strip().split("\n\n")[0]) if not said else ""
    why = f" **Why:** {sentence(said['Why'])}" if said.get("Why") else f" {sentence(rest)}" if rest else ""
    day = datetime.fromtimestamp(when, timezone.utc)
    return (f"- **{day.day} {day:%b %Y, %H:%M}** ({kinds(files)}): {sentence(what[:1].upper() + what[1:])}{why} "
            f"[See the change](https://github.com/{slug}/commit/{sha})")


def main():
    pdir, slug = sys.argv[1].rstrip("/"), sys.argv[2]
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", slug):
        sys.exit("Bad repository name")
    page = Path(pdir, "UPDATES.md")
    text = page.read_text(encoding="utf-8") if page.exists() else HEAD
    if MARK not in text:
        sys.exit(f"{page} has lost the line {MARK}")
    known = re.findall(r"/commit/([0-9a-f]{7,40})", text)
    try:
        span = f"{git('rev-parse', '--verify', '-q', FIRST + '^').strip()}..HEAD"
    except subprocess.CalledProcessError:
        span = "HEAD"  # another repository (the self-test)
    new = []
    for block in git("log", "--no-merges", f"--author=^{AUTHOR} <", "--format=%x1e%H%x1f%ct%x1f%B%x1f", "--name-only", span).split("\x1e")[1:]:
        sha, when, message, files = block.split("\x1f")
        files = [f for f in files.strip().splitlines() if f]
        if not files or SCRIPTED.search(message.partition("\n")[0]) or any(sha.startswith(k) for k in known):
            continue
        if any(re.match(r"projects/[^/]+/product/", f) for f in files):
            continue
        new.append(entry(sha, int(when), message.strip(), files, slug))
    if new:
        head, _, old = text.partition(MARK)
        page.write_text(f"{head}{MARK}\n" + "\n".join(new) + "\n" + old.lstrip("\n"), encoding="utf-8")
    print(f"{len(new)} new in {page}")


if __name__ == "__main__":
    main()
