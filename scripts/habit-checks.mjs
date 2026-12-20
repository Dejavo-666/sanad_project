#!/usr/bin/env node
// Automatic habit checks (the owner's rule, 18 December 2026), run with the product's checks (wf.sh run_checks, so in
// wf-check and in GitHub's checks job):
//   - file size: a code file in src/ or scripts/ over 400 lines, or a test file over 600 lines;
//   - empty error handlers: a catch block with nothing but comments in it, or .catch(() => null / {} / undefined);
//   - browser tests: page reloads, waitForTimeout and setTimeout sleeps in tests/e2e;
//   - outside links (with --links): every http(s) address in content/, src/ and messages/ must open (no 404, no dead
//     host) and must not be, or land on, a site's home page. Safety links (content/safety/, for example the
//     emergency-number sources) are fetched on every full run even when listed, so a dead one is never silent.
// What the product already had on 18 December 2026 is listed in HABITS-BASELINE.txt next to the product folder and
// does not count: a listed file may keep its count (a listed large file may grow by 20 lines at most), and a listed link
// that fails is only a warning. Anything new fails. A catch that must stay empty needs a comment "wf-ok: <reason>"
// inside it (the guard flags those for the review).
//   node habit-checks.mjs check <product folder> [--links]   prints "habit: <file>:<line>: <problem>"; exit 1 if any
//   node habit-checks.mjs baseline <product folder>           prints a new HABITS-BASELINE.txt (the orchestrator's job)
//   node habit-checks.mjs safety-links <product folder>       fetches only the safety links; exit 1 if any is dead
//                                                             or a home page (.github/workflows/safety-links.yml)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { execFile } from 'node:child_process';

const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const TEXT = /\.(ts|tsx|js|jsx|mjs|cjs|json|md|mdx|ya?ml|txt|html)$/;
const LIMIT_CODE = 400; const LIMIT_TEST = 600; const GROW = 20; const GROW_MAX = 100;
const WF_OK = /wf-ok:\s*\S+(\s+\S+){3,}/;
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', 'coverage', 'playwright-report', 'test-results', 'dist', 'build']);

function walk(dir, root, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name); const st = statSync(p);
    if (st.isDirectory()) walk(p, root, out); else out.push(relative(root, p).split('\\').join('/'));
  }
  return out;
}
const read = (f) => readFileSync(f, 'utf8');
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
// Links people rely on in an emergency: never exempt from fetching (the owner's request, 18 December 2026).
const isSafety = (f) => /^content\/safety\//.test(f);
const isTest = (f) => /^tests\//.test(f) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(f);

// Code with comments and strings kept, but positions unchanged; good enough for the patterns below.
function emptyCatches(text) {
  const hits = [];
  const block = /\bcatch\s*(\([^()]*\))?\s*\{((?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*)\}/g;
  let m;
  while ((m = block.exec(text))) {
    if (WF_OK.test(m[2])) continue;
    hits.push({ line: lineOf(text, m.index), what: m[2].trim() ? 'a catch block with only a comment in it (the error is lost)' : 'an empty catch block (the error is lost)' });
  }
  const body = '(?:\\{(?:\\s|\\/\\/[^\\n]*\\n|\\/\\*[\\s\\S]*?\\*\\/)*\\}|undefined|null|void 0|false|\\[\\]|\'\')';
  const arrow = new RegExp(`\\.catch\\(\\s*(?:(?:async\\s+)?(?:\\(\\s*(?:\\w+(?:\\s*:\\s*\\w+)?)?\\s*\\)|\\w+)\\s*=>\\s*${body}|function\\s*\\w*\\s*\\(\\s*\\w*\\s*\\)\\s*\\{\\s*\\})\\s*\\)`, 'g');
  const lines = text.split('\n');
  while ((m = arrow.exec(text))) {
    const ln = lineOf(text, m.index);
    const last = lineOf(text, m.index + m[0].length);
    if (WF_OK.test([lines[ln - 2] || '', ...lines.slice(ln - 1, last)].join('\n'))) continue;
    hits.push({ line: ln, what: `${m[0].slice(0, 40)} swallows the error with no log` });
  }
  return hits;
}

function e2eWaits(text) {
  const hits = []; const re = /\.reload\s*\(|\bwaitForTimeout\s*\(|\bsetTimeout\s*\(|\.goto\(\s*page\.url\(\)\s*\)/g; let m;
  const lines = text.split('\n');
  while ((m = re.exec(text))) {
    // A wait that is part of what the test sets up (a slow network in page.route) can carry "wf-ok: <reason>".
    const ln = lineOf(text, m.index); if (WF_OK.test(`${lines[ln - 2] || ''}\n${lines[ln - 1] || ''}`)) continue;
    const what = /reload|goto/.test(m[0]) ? 'a page reload in a browser test (it hides a screen that does not update by itself)' : 'a fixed wait in a browser test (wait for the state you need instead)';
    hits.push({ line: ln, what });
  }
  return hits;
}

function urls(text) {
  const out = []; const re = /https?:\/\/[^\s"'<>`\\)\]]+/g; let m;
  while ((m = re.exec(text))) {
    let u = m[0].replace(/[.,;:!?]+$/, '');
    if (/\$\{|\{\{|\{/.test(u)) continue;
    let host; try { host = new URL(u).hostname; } catch { continue; }
    if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$|(^|\.)example\.(com|org|net)$|(^|\.)w3\.org$|(^|\.)schema\.org$/.test(host)) continue;
    // Addresses the app calls (AI and other APIs) are not links for people to open.
    if (/^(api|generativelanguage)\./.test(host) || /^\/(v\d+|api)(\/|$)/.test(new URL(u).pathname)) continue;
    out.push({ url: u, line: lineOf(text, m.index) });
  }
  return out;
}

function scan(product) {
  const files = walk(product, product);
  const res = { size: new Map(), catch: new Map(), wait: new Map(), links: [] };
  for (const f of files) {
    if (CODE.test(f) && !f.endsWith('.d.ts') && /^(src|tests|scripts)\//.test(f)) {
      const t = read(join(product, f)); const n = t.split('\n').length - (t.endsWith('\n') ? 1 : 0);
      res.size.set(f, n);
      const c = emptyCatches(t); if (c.length) res.catch.set(f, c);
      if (/^tests\/e2e\//.test(f)) { const w = e2eWaits(t); if (w.length) res.wait.set(f, w); }
    }
    if (TEXT.test(f) && /^(content|src|messages)\//.test(f) && !isTest(f)) {
      for (const u of urls(read(join(product, f)))) res.links.push({ ...u, file: f });
    }
  }
  return res;
}

function loadBaseline(product) {
  // WF_HABITS_BASELINE: built from main's product for this run (wf.sh habits-baseline); else the project's file.
  const env = process.env.WF_HABITS_BASELINE;
  const f = env && existsSync(env) ? env : join(dirname(product), 'HABITS-BASELINE.txt'); const b = { size: new Map(), catch: new Map(), wait: new Map(), link: new Set() };
  if (!existsSync(f)) return b;
  for (const line of read(f).split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    if (c.length < 3 || line.startsWith('#')) continue;
    if (c[0] === 'link') b.link.add(c[1]); else if (b[c[0]]) b[c[0]].set(c[1], Number(c[2]) || 0);
  }
  return b;
}

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const curl = (u) => new Promise((resolve) => {
  execFile('curl', ['-sL', '-o', '/dev/null', '-m', '20', '-A', UA, '-w', '%{http_code} %{url_effective}', u], { timeout: 30000 },
    (err, stdout) => { const [code, eff] = String(stdout || '').trim().split(' '); resolve({ code: Number(code) || 0, eff: eff || u }); });
});
const isHome = (u) => { try { const x = new URL(u); return (x.pathname === '/' || x.pathname === '') && !x.search; } catch { return false; } };

async function checkLink(u) {
  let r = await curl(u);
  if (r.code === 0 || r.code >= 500) { await new Promise((s) => setTimeout(s, 2000)); r = await curl(u); }
  if (r.code === 0) return { dead: true, why: 'does not open (no answer: wrong address, dead site or no network)' };
  if (r.code === 404 || r.code === 410) return { dead: true, why: `does not open (HTTP ${r.code}: the page is gone)` };
  if (r.code >= 500) return { dead: true, why: `does not open (HTTP ${r.code}, twice)` };
  if (!isHome(u) && isHome(r.eff)) return { dead: true, why: `lands on the site's home page (${r.eff}): the page it named is gone` };
  return { dead: false, code: r.code };
}

async function check(product, withLinks) {
  const s = scan(product); const b = loadBaseline(product); const fails = []; const notes = [];
  for (const [f, n] of s.size) {
    const lim = isTest(f) ? LIMIT_TEST : LIMIT_CODE; const old = b.size.get(f);
    if (n <= lim) continue;
    // The senior tester's own files: the worker may not split them, so they are for the review to judge.
    const out = /(^|\/)senior\//.test(f) ? notes : fails;
    if (old === undefined) out.push(`${f}:1: ${n} lines, over the limit of ${lim}. Split it into smaller files, each with one job.`);
    else if (n > old + GROW_MAX) out.push(`${f}:1: ${n} lines; it already had ${old} (over the limit of ${lim}) and grew by more than ${GROW_MAX}. Move the new part, with its one job, into a new file.`);
    else if (n > old + GROW) notes.push(`${f}:1: grew from ${old} to ${n} lines (over the limit of ${lim}); the review judges whether a part should move to its own file.`);
  }
  for (const kind of ['catch', 'wait']) {
    for (const [f, hits] of s[kind]) {
      const allowed = b[kind].get(f) || 0;
      if (hits.length <= allowed) continue;
      // The file's older ones are listed too (the check cannot tell which are new); remove the new ones.
      const extra = allowed ? ` (the file had ${allowed} before, now ${hits.length}: remove the new ones)` : '';
      const fix = kind === 'catch' ? ' Log it, show it, or fail; or add a comment "wf-ok: <reason>" inside it.' : '';
      for (const h of hits) fails.push(`${f}:${h.line}: ${h.what}${extra}.${fix}`);
    }
  }
  if (withLinks) {
    // Links main already had are not fetched again on every run (the review hears about a dead one from the owner),
    // except safety links, which are fetched every time; a listed one that is dead is a loud note for the review.
    const uniq = new Map(); for (const l of s.links) if (!uniq.has(l.url) && (!b.link.has(l.url) || isSafety(l.file))) uniq.set(l.url, l);
    const list = [...uniq.values()]; const results = [];
    for (let i = 0; i < list.length; i += 8) results.push(...await Promise.all(list.slice(i, i + 8).map(async (l) => ({ l, r: await checkLink(l.url) }))));
    // Every address gave no answer: if a well-known site does not answer either, there is no network here.
    const all0 = results.length > 0 && results.every(({ r }) => r.dead && /no answer/.test(r.why));
    if (all0 && (await curl('https://github.com/')).code === 0) {
      const msg = 'the outside-link check could not reach any address (no network?), so links were not checked';
      if (process.env.GITHUB_ACTIONS === 'true') fails.push(`(links):1: ${msg}.`); else notes.push(msg);
    } else {
      for (const { l, r } of results) {
        const known = b.link.has(l.url);
        const problems = [];
        if (r.dead) problems.push(r.why);
        if (isHome(l.url)) problems.push("is a site's home page: link the exact page (manual, guide or source) or leave the link out");
        const loud = known && isSafety(l.file) ? 'SAFETY LINK, tell the owner: ' : '';
        for (const p of problems) (known ? notes : fails).push(`${loud}${l.file}:${l.line}: ${l.url} ${p}${known ? ' (listed in HABITS-BASELINE.txt, so only a warning)' : '.'}`);
      }
      notes.push(`${results.length} outside link(s) checked.`);
    }
  } else notes.push('Outside links not checked in a quick check (they are checked in every full run).');
  for (const f of fails) console.log(`habit: ${f}`);
  for (const n of notes) console.log(`note: ${n}`);
  return fails.length ? 1 : 0;
}

function baseline(product) {
  const s = scan(product);
  console.log('# Habit checks: what the product already had when the checks started (scripts/habit-checks.mjs).');
  console.log('# These do not count; anything new fails. Rebuilt only by the orchestrator: node scripts/habit-checks.mjs baseline <product>');
  console.log('# kind | file or address | allowed');
  for (const [f, n] of [...s.size].sort()) if (n > (isTest(f) ? LIMIT_TEST : LIMIT_CODE)) console.log(`size | ${f} | ${n}`);
  for (const [f, h] of [...s.catch].sort()) console.log(`catch | ${f} | ${h.length}`);
  for (const [f, h] of [...s.wait].sort()) console.log(`wait | ${f} | ${h.length}`);
  for (const u of [...new Set(s.links.map((l) => l.url))].sort()) console.log(`link | ${u} | known`);
}

// The safety links alone, every one fetched; for the scheduled check, so a link that dies between tasks is found.
async function safetyLinks(product) {
  const list = [...new Map(scan(product).links.filter((l) => isSafety(l.file)).map((l) => [l.url, l])).values()];
  if (!list.length) { console.log('habit: (safety links):1: no safety links found; the check looked in content/safety/.'); return 1; }
  let bad = 0;
  for (const l of list) {
    const r = await checkLink(l.url);
    const why = r.dead ? r.why : isHome(l.url) ? "is a site's home page: link the exact page" : '';
    if (why) { bad++; console.log(`habit: ${l.file}:${l.line}: ${l.url} ${why}.`); } else console.log(`ok: ${l.url} (HTTP ${r.code})`);
  }
  console.log(`note: ${list.length} safety link(s) checked, ${bad} failed.`);
  return bad ? 1 : 0;
}

const [cmd, product, flag] = process.argv.slice(2);
if (!product || !existsSync(product)) { console.error('Usage: habit-checks.mjs check|baseline|safety-links <product folder> [--links]'); process.exit(2); }
if (cmd === 'check') process.exit(await check(product, flag === '--links'));
else if (cmd === 'baseline') baseline(product);
else if (cmd === 'safety-links') process.exit(await safetyLinks(product));
else { console.error('Usage: habit-checks.mjs check|baseline|safety-links <product folder> [--links]'); process.exit(2); }
