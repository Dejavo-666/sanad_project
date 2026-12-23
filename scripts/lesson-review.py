#!/usr/bin/env python3
"""Lean Opus lesson reviews (the owner's choice of 21 December 2026, "Set up 1 and 3").

A lesson review used to read 48 lesson files and the tester's findings one file at a time and fix them one edit at a
time: 120 to 145 steps, each re-sending the whole conversation (about $19 a set). This script cuts the steps; the
review still reads every lesson in the set (the owner's "Keep full reviews").

  pack  <task> [--base REF] [--ref REF] [--out DIR] [--files F ...]
        Writes a few review pack parts (part-01.md, part-02.md, ...) and drafts.json to DIR (default
        $TMPDIR/sanad-review/<task>, outside the repository). Each lesson appears once, English and Arabic side by
        side field by field, with the JSON path of every text, quizzes with the right answer marked, a quiz balance
        line, and the tester's draft edits for that lesson right under it. Part 1 starts with the tester's findings
        (agent-tester/pr-*-<task>.md) and the other changed academy files (practicals, syllabus) as a diff.
        Lessons are the ones changed between --base (default origin/main) and --ref (default HEAD).

  apply <changes.json> [--drafts drafts.json] [--dry-run]
        Applies one change list to the lessons' own files, in place, keeping each file's formatting. Nothing is
        written unless every change applies. Entries (a JSON list):
          {"draft": "S3"}                                   take the tester's draft S3 as it is
          {"draft": "S3", "new_text": "..."}                take draft S3 with your own new text
          {"draft": "S19-S48"}                              take every draft in that range as it is
          {"file": F, "old_text": "...", "new_text": "..."} replace text that occurs exactly once in F (spaces and
                                                           line breaks may differ)
          {"file": F, "path": "quiz/2/answer", "old": 1, "new": 3}            replace one value (old must match)
          {"file": F, "path": "blocks/4", "insert": {...}}                    insert before item 4 ("blocks/-" adds
                                                                              at the end)
          {"file": F, "path": "blocks/4", "delete": true, "old": {...}}       remove item 4 (old must match)
        F is the path from the repository root (projects/<p>/product/content/academy/...) or from content/academy/.
        Only files under projects/<p>/product/content/academy/ may change.

The pack and the change list are temporary working files: they never go into the repository, and every fix lands
in the lesson's own file. Usage: python3 -I scripts/lesson-review.py pack|apply ... (no installs).
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, tempfile

PART_CHARS = 50000
SKIP_KEYS = {"id", "kind", "type", "from", "to", "direction", "minutes", "objectiveBlocks", "answer"}


def git(*a, cwd=None):
    return subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True, check=True).stdout


def root():
    return git("rev-parse", "--show-toplevel").strip()


# ---------- a JSON reader that knows where each value sits in the text ----------
_WS = re.compile(r"[ \t\n\r]*")
_NUM = re.compile(r"-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?")


def spans(text):
    """Returns {path tuple: (start, end)} for every value in a JSON text."""
    out = {}

    def ws(i):
        return _WS.match(text, i).end()

    def val(i, path):
        i = ws(i); c = text[i]
        if c == "{":
            j = ws(i + 1)
            if text[j] == "}":
                out[path] = (i, j + 1); return j + 1
            while True:
                j = ws(j); key, j = json.decoder.scanstring(text, j + 1)
                j = ws(j); assert text[j] == ":"; j = val(j + 1, path + (key,)); j = ws(j)
                if text[j] == "}":
                    out[path] = (i, j + 1); return j + 1
                assert text[j] == ","; j += 1
        if c == "[":
            j = ws(i + 1); k = 0
            if text[j] == "]":
                out[path] = (i, j + 1); return j + 1
            while True:
                j = val(j, path + (k,)); j = ws(j); k += 1
                if text[j] == "]":
                    out[path] = (i, j + 1); return j + 1
                assert text[j] == ","; j += 1
        if c == '"':
            _, j = json.decoder.scanstring(text, i + 1); out[path] = (i, j); return j
        for lit in ("true", "false", "null"):
            if text.startswith(lit, i):
                out[path] = (i, i + len(lit)); return i + len(lit)
        m = _NUM.match(text, i); out[path] = (i, m.end()); return m.end()

    val(0, ())
    return out


def parse_path(p):
    return tuple(int(x) if re.fullmatch(r"-?\d+", x) else x for x in p.strip("/").split("/") if x != "")


def get(obj, path):
    for k in path:
        obj = obj[k]
    return obj


def dumps_at(value, text, pos):
    """value as JSON, indented to fit at text[pos]."""
    if not isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    line_start = text.rfind("\n", 0, pos) + 1
    if text[line_start:pos].strip():  # an inline list or object: keep the value on one line too
        return json.dumps(value, ensure_ascii=False)
    ind = re.match(r"[ \t]*", text[line_start:]).group(0)
    return json.dumps(value, ensure_ascii=False, indent=2).replace("\n", "\n" + ind)


# ---------- pack ----------
def lesson_label(path, answer=None):
    mark = " (RIGHT)" if answer is not None and len(path) >= 2 and path[-2] == "options" and path[-1] == answer else ""
    return "/".join(str(x) for x in path) + mark


def leaves(obj, path=()):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in SKIP_KEYS:
                continue
            yield from leaves(v, path + (k,))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from leaves(v, path + (i,))
    elif isinstance(obj, str):
        yield path, obj


def balance(d):
    qs = d.get("quiz") or []
    pos = set(); longest = shortest = 0
    for q in qs:
        o = q.get("options") or []; a = q.get("answer")
        if not o or not isinstance(a, int) or a >= len(o):
            continue
        pos.add(a); L = [len(x) for x in o]
        longest += L[a] == max(L) and L.count(max(L)) == 1
        shortest += L[a] == min(L) and L.count(min(L)) == 1
    bad = []
    if qs and len(pos) < 3: bad.append("FAIL: right answers use %d positions" % len(pos))
    if longest >= 3: bad.append("FAIL: right answer longest in %d questions" % longest)
    if shortest >= 3: bad.append("warn: right answer shortest in %d questions" % shortest)
    return "positions %s, longest %d, shortest %d%s" % (sorted(pos), longest, shortest, ("  " + "; ".join(bad)) if bad else "")


def one_line(s):
    return re.sub(r"\s*\n\s*", " ", s.strip())


def draft_change(d):
    """OLD => NEW for a draft, showing only the lines that change when the draft spans several lines."""
    o = [x.strip() for x in d["old_text"].strip().splitlines()]
    n = [x.strip() for x in d["new_text"].strip().splitlines()]
    if len(o) > 1 and len(o) == len(n):
        pairs = [(a, b) for a, b in zip(o, n) if a != b]
        if pairs:
            return " ; ".join("OLD %s => NEW %s" % p for p in pairs)
    return "OLD %s => NEW %s" % (one_line(d["old_text"]), one_line(d["new_text"]))


def draft_value(raw):
    """The text of an "Old text:" / "New text:" field: a code block, or written right after the label, maybe quoted."""
    fence = re.search(r"^```[a-z]*\n(.*?)\n?^```", raw, re.S | re.M)
    if fence:
        return fence.group(1)
    v = raw.strip()
    # Quotes around the whole text are the tester's; quotes inside mean it may be JSON ("body": "...") and stay.
    for q in ('"', "`"):
        if len(v) > 1 and v[0] == v[-1] == q and not re.search(r"(?<!\\)" + q, v[1:-1]):
            return v[1:-1]
    return v


def parse_drafts(md):
    """The tester's "### S<n>: <file>, <where>" drafts, in every form its models write them (see draft_value)."""
    out = []
    for m in re.finditer(r"^### (S\d+): `?(\S+?\.json)`?,? ?(.*?)\n(.*?)(?=^### S\d+:|^## |\Z)", md, re.M | re.S):
        sid, f, where, body = m.groups()
        t = re.search(r"^Old text:(.*?)^New text:(.*?)(?=^Why:|\Z)", body, re.M | re.S)
        why = re.search(r"^Why:\s*(.*)$", body, re.M)
        prob = re.search(r"^Problem:\s*(.*)$", body, re.M)
        if t:
            out.append({"id": sid, "file": f, "where": where.strip(), "old_text": draft_value(t.group(1)),
                        "new_text": draft_value(t.group(2)),
                        "why": why.group(1).strip() if why else "", "problem": prob.group(1).strip() if prob else ""})
    return out


def draft_file(f, acad, lessons):
    """A draft's file as a path from the repository root: the tester also writes content/academy/... or a bare name."""
    if "content/academy/" in f:
        return acad + f.split("content/academy/", 1)[1]
    if "/" not in f:
        hits = [b for b in lessons if os.path.basename(b) == re.sub(r"\.(en|ar)\.json$", "", f)]
        return os.path.dirname(hits[0]) + "/" + f if len(hits) == 1 else acad + f
    return acad + f if f.startswith("lessons/") else f


def cmd_pack(a):
    r = root(); os.chdir(r)
    proj = glob.glob("projects/*/tasks/%s" % a.task)
    if not proj:
        sys.exit("no task folder projects/*/tasks/%s" % a.task)
    pdir = proj[0].split("/tasks/")[0]
    acad = pdir + "/product/content/academy/"
    if a.files:
        changed = a.files
    else:
        changed = git("diff", "--name-only", "--diff-filter=AM", "%s...%s" % (a.base, a.ref), "--", acad).split()
    lessons = sorted({re.sub(r"\.(en|ar)\.json$", "", f) for f in changed if "/lessons/" in f and f.endswith(".json")})
    other = [f for f in changed if "/lessons/" not in f and f.startswith(acad)]
    out = a.out or os.path.join(tempfile.gettempdir(), "sanad-review", a.task)
    if os.path.isdir(out):
        shutil.rmtree(out)
    os.makedirs(out)

    tester = sorted(glob.glob("%s/agent-tester/pr-*-%s.md" % (pdir, a.task)))
    md = open(tester[-1], encoding="utf-8").read() if tester else ""
    drafts = parse_drafts(md)
    by_file = {}
    for d in drafts:
        d["file"] = draft_file(d["file"], acad, lessons)
        by_file.setdefault(re.sub(r"^.*?content/academy/", "", d["file"]), []).append(d)

    head = ["# Review pack: %s" % a.task, "",
            "Lessons changed (%d sets of EN+AR): %s" % (len(lessons), ", ".join(os.path.basename(x) for x in lessons)),
            "Base %s, ref %s. Working files only: fixes go into each lesson's own file with `apply`." % (a.base, a.ref), ""]
    if md:
        findings = md.split("## Suggested changes (drafts)")[0]
        for sec in ("Files the tester read", "Lessons read"):  # file lists only; the pack shows every lesson anyway
            findings = re.sub(r"^## %s.*?(?=^## |\Z)" % sec, "", findings, flags=re.S | re.M)
        head += ["## Tester findings (%s; drafts are under each lesson below, %d drafts in drafts.json)" %
                 (os.path.basename(tester[-1]), len(drafts)), "", findings.strip(), ""]
    else:
        head += ["## Tester findings: none found for this task", ""]
    for f in other:
        diff = git("diff", "-U1", "%s...%s" % (a.base, a.ref), "--", f) if not a.files else ""
        head += ["## Other changed file: %s" % f, "```diff", diff.strip() or "(no diff available)", "```", ""]
    chunks = ["\n".join(head)]

    def read(f):  # the file as it is at --ref (the working copy for HEAD or --files)
        if a.files or a.ref == "HEAD":
            return open(f, encoding="utf-8").read() if os.path.exists(f) else None
        try:
            return git("show", "%s:%s" % (a.ref, f))
        except subprocess.CalledProcessError:
            return None

    for d in drafts:  # does the draft's old text still occur exactly once in its file?
        t = read(d["file"]) if d["file"].startswith("projects/") else None
        n = len(list(flex(d["old_text"]).finditer(t))) if t is not None else 0
        d["matches"] = n
    for base in lessons:
        te, ta = read(base + ".en.json"), read(base + ".ar.json")
        en = json.loads(te) if te else {}
        ar = json.loads(ta) if ta else {}
        short = re.sub(r"^.*?content/academy/", "", base)
        lines = ["", "## %s  (EN %s | AR %s)" % (short, "ok" if en else "MISSING", "ok" if ar else "MISSING"),
                 "EN quiz: " + balance(en), "AR quiz: " + balance(ar)]
        ar_leaves = dict(leaves(ar)); seen = set()
        for path, v in leaves(en):
            ans = None
            if len(path) >= 2 and path[0] == "quiz" and "options" in path:
                ans = en["quiz"][path[1]].get("answer")
            lines.append("- %s: %s" % (lesson_label(path, ans), one_line(v)))
            if path in ar_leaves:
                arans = None
                if ans is not None:
                    arans = ar["quiz"][path[1]].get("answer")
                mark = " (RIGHT)" if arans is not None and path[-1] == arans else ""
                note = "" if (ans is None or ans == arans) else "  [AR answer %s, EN answer %s]" % (arans, ans)
                lines.append("  AR%s: %s%s" % (mark, one_line(ar_leaves[path]), note)); seen.add(path)
            else:
                lines.append("  AR: (no text at this path)")
        for path, v in leaves(ar):
            if path not in seen:
                lines.append("- AR only %s: %s" % ("/".join(map(str, path)), one_line(v)))
        for lang in ("en", "ar"):
            for d in by_file.get(short + ".%s.json" % lang, []):
                stale = "" if d["matches"] == 1 else " [OLD TEXT FOUND %d TIMES IN THE FILE: apply would refuse it]" % d["matches"]
                lines.append("  DRAFT %s%s (%s, %s, %s): %s | why: %s" % (
                    d["id"], stale, lang.upper(), d["where"], d["problem"], draft_change(d), d["why"]))
        chunks.append("\n".join(lines))
    leftovers = [d for f, ds in by_file.items() for d in ds if not any(f.startswith(re.sub(r"^.*?content/academy/", "", b) + ".") for b in lessons)]
    if leftovers:
        chunks.append("\n## Drafts for other files\n" + "\n".join(
            "- DRAFT %s (%s, %s): %s | why: %s" % (d["id"], d["file"], d["where"], draft_change(d), d["why"])
            for d in leftovers))

    json.dump(drafts, open(os.path.join(out, "drafts.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    parts, cur = [], ""
    for c in chunks:
        if cur and len(cur) + len(c) > PART_CHARS:
            parts.append(cur); cur = ""
        while len(c) > PART_CHARS:  # one oversized chunk (long findings): split at a line break
            cut = c.rfind("\n", 0, PART_CHARS)
            cut = cut if cut > 0 else PART_CHARS
            parts.append(c[:cut]); c = c[cut:]
        cur += c + "\n"
    if cur.strip():
        parts.append(cur)
    for i, p in enumerate(parts, 1):
        with open(os.path.join(out, "part-%02d.md" % i), "w", encoding="utf-8") as fh:
            fh.write("<!-- part %d of %d -->\n%s" % (i, len(parts), p))
    print("Pack: %d part(s) in %s (read each part once, in order); %d lessons; %d tester drafts in drafts.json"
          " (%d whose old text is not in the file exactly once)"
          % (len(parts), out, len(lessons), len(drafts), sum(d["matches"] != 1 for d in drafts)))


# ---------- apply ----------
def resolve(r, f):
    f = f.strip()
    cand = f if f.startswith("projects/") else None
    if cand is None:
        hits = glob.glob(os.path.join(r, "projects/*/product/content/academy", f))
        if len(hits) != 1:
            raise ValueError("cannot find %s under projects/*/product/content/academy" % f)
        cand = os.path.relpath(hits[0], r)
    if not re.fullmatch(r"projects/[^/]+/product/content/academy/[^\s]+\.json", cand) or ".." in cand:
        raise ValueError("%s is not an academy content file" % f)
    return cand


def sep(text, pos):
    """The separator between list items as the list at text[pos] writes it: one per line, or inline."""
    before = text[text.rfind("\n", 0, pos) + 1:pos]
    return ",\n" + before if before.strip() == "" else ", "


def flex(old):
    """Regex for old text in which runs of spaces and line breaks may differ."""
    toks = re.split(r"\s+", old.strip())
    return re.compile(r"\s+".join(re.escape(t) for t in toks if t))


def cmd_apply(a):
    r = root()
    changes = json.load(open(a.changes, encoding="utf-8"))
    dpath = a.drafts or os.path.join(os.path.dirname(os.path.abspath(a.changes)), "drafts.json")
    drafts = {d["id"]: d for d in (json.load(open(dpath, encoding="utf-8")) if os.path.exists(dpath) else [])}
    expanded = []  # {"draft": "S19-S48"} takes a range of drafts
    for ch in changes:
        m = re.fullmatch(r"S(\d+)-S?(\d+)", str(ch.get("draft", ""))) if isinstance(ch, dict) and "new_text" not in ch else None
        expanded += [{"draft": "S%d" % i} for i in range(int(m.group(1)), int(m.group(2)) + 1) if "S%d" % i in drafts] if m else [ch]
    changes = expanded
    texts, errors, counts = {}, [], {}
    for n, ch in enumerate(changes, 1):
        try:
            ch = dict(ch)
            if "draft" in ch:
                d = drafts.get(ch["draft"])
                if not d:
                    raise ValueError("no draft %s in %s" % (ch["draft"], dpath))
                ch = {"file": d["file"], "old_text": d["old_text"], "new_text": ch.get("new_text", d["new_text"])}
            f = resolve(r, ch["file"])
            if f not in texts:
                texts[f] = open(os.path.join(r, f), encoding="utf-8").read()
            t = texts[f]
            if "old_text" in ch:
                hits = list(flex(ch["old_text"]).finditer(t))
                if len(hits) != 1:
                    raise ValueError("old text found %d times in %s" % (len(hits), f))
                t = t[:hits[0].start()] + ch["new_text"].strip() + t[hits[0].end():]
            else:
                path = parse_path(ch["path"]); obj = json.loads(t); sp = spans(t)
                if "insert" in ch:
                    lst_path, idx = path[:-1], path[-1]
                    lst = get(obj, lst_path)
                    if not isinstance(lst, list):
                        raise ValueError("%s is not a list" % "/".join(map(str, lst_path)))
                    if idx in (-1, "-") or idx == len(lst):
                        if lst:
                            s0, e = sp[lst_path + (len(lst) - 1,)]
                            t = t[:e] + sep(t, s0) + dumps_at(ch["insert"], t, s0) + t[e:]
                        else:
                            s, e = sp[lst_path]; t = t[:s] + "[" + json.dumps(ch["insert"], ensure_ascii=False) + "]" + t[e:]
                    else:
                        s0 = sp[lst_path + (idx,)][0]
                        t = t[:s0] + dumps_at(ch["insert"], t, s0) + sep(t, s0) + t[s0:]
                else:
                    cur = get(obj, path)
                    if cur != ch.get("old"):
                        raise ValueError("value at %s is not the given old value" % ch["path"])
                    s, e = sp[path]
                    if ch.get("delete"):
                        lst = get(obj, path[:-1]); i = path[-1]
                        if len(lst) == 1:
                            ps, pe = sp[path[:-1]]; t = t[:ps] + "[]" + t[pe:]
                        elif i < len(lst) - 1:
                            ns = sp[path[:-1] + (i + 1,)][0]; t = t[:s] + t[ns:]
                        else:
                            pe = sp[path[:-1] + (i - 1,)][1]; t = t[:pe] + t[e:]
                    else:
                        t = t[:s] + dumps_at(ch["new"], t, s) + t[e:]
                        if get(json.loads(t), path) != ch["new"]:
                            raise ValueError("value at %s did not come out as given" % ch["path"])
            json.loads(t)
            texts[f] = t; counts[f] = counts.get(f, 0) + 1
        except (ValueError, KeyError, IndexError, TypeError, AssertionError, json.JSONDecodeError) as e:
            errors.append("change %d: %s" % (n, e))
    if errors:
        print("NOTHING WRITTEN. %d of %d changes failed:" % (len(errors), len(changes)))
        print("\n".join(errors)); sys.exit(1)
    for f, t in texts.items():
        if not a.dry_run:
            open(os.path.join(r, f), "w", encoding="utf-8").write(t)
    print("%s %d changes in %d files:" % ("Would apply" if a.dry_run else "Applied", len(changes), len(texts)))
    for f in sorted(counts):
        d = json.loads(texts[f])
        print("  %s: %d change(s); quiz %s" % (f, counts[f], balance(d) if isinstance(d, dict) and "quiz" in d else "-"))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("pack"); p.add_argument("task"); p.add_argument("--base", default="origin/main")
    p.add_argument("--ref", default="HEAD"); p.add_argument("--out"); p.add_argument("--files", nargs="*")
    q = sub.add_parser("apply"); q.add_argument("changes"); q.add_argument("--drafts"); q.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    cmd_pack(a) if a.cmd == "pack" else cmd_apply(a)


if __name__ == "__main__":
    main()
