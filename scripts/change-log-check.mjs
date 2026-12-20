#!/usr/bin/env node
// The change-log check for pull requests made by the remote Gemini agent in Antigravity (the owner's choice,
// 20 December 2026: "make organized logs of file changes on repo saved, to be checked").
//   node scripts/change-log-check.mjs [--base <ref>] [--branch <name>] [--repo <folder>]
// Compares the branch's changes since it left <base> (default origin/main) with the run log the agent wrote:
//   - exactly one new run log, projects/<project>/agent-runs/<name>.md, and a line for it in
//     projects/<project>/AGENT-RUNS.md;
//   - the run log's fields (Date, Task, Lane, Branch, Base), its report, and one row in its file table for every
//     file the branch added, changed or deleted, with the right action, and no row for a file it did not touch;
//   - no change outside the agent's area: the lessons lane may change only content/academy, the content lane only
//     the files its CONTENT-BRIEF.md lists; no lane may change scripts, workflows, records or secrets;
//   - in the content lane, a mistakes check that answers every item of MISTAKES-TO-AVOID.md (scripts/mistakes-gate.mjs).
// Prints every problem, numbered; exit code 1 when there are any, 2 when it cannot run.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseMistakes, checkAnswers } from './mistakes-gate.mjs';

const ACTIONS = { A: 'added', M: 'changed', D: 'deleted' };
const LANES = ['lessons', 'content'];

const die = (msg) => { console.error(`ERROR: ${msg}`); process.exit(2); };

export function parseArgs(argv) {
  const opts = { base: 'origin/main', branch: process.env.GITHUB_HEAD_REF || '', repo: process.cwd() };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--base' || a === '--branch' || a === '--repo') {
      const v = argv[i + 1];
      if (v === undefined) die(`${a} needs a value.`);
      opts[a.slice(2)] = v; i += 1;
    } else die(`Unknown option "${a}". Usage: change-log-check.mjs [--base <ref>] [--branch <name>] [--repo <folder>]`);
  }
  return opts;
}

// "A\tpath" lines of git diff --name-status --no-renames, as [{ status, path }].
export function parseNameStatus(text) {
  return text.split('\n').filter(Boolean).map((line) => {
    const [status, ...rest] = line.split('\t');
    return { status: status.trim().charAt(0), path: rest.join('\t') };
  });
}

// The "- Field: value" lines at the top of a run log.
export function parseFields(text) {
  const fields = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^- ([A-Za-z]+):\s*(.*)$/);
    if (m && !(m[1].toLowerCase() in fields)) fields[m[1].toLowerCase()] = m[2].trim().replace(/^`|`$/g, '');
    if (/^## /.test(line)) break;
  }
  return fields;
}

// The text under "## <title>" up to the next "## " heading.
export function section(text, title) {
  const lines = text.split('\n'); const out = []; let inside = false;
  for (const line of lines) {
    if (/^## /.test(line)) { if (inside) break; inside = line.slice(3).trim().toLowerCase() === title.toLowerCase(); continue; }
    if (inside) out.push(line);
  }
  return inside || out.length ? out.join('\n').trim() : null;
}

// Rows of the "## Files changed" table: | # | File | Action | What changed | Why |
export function parseFileRows(text) {
  const body = section(text, 'Files changed');
  if (body === null) return null;
  const rows = [];
  for (const line of body.split('\n')) {
    if (!/^\|/.test(line.trim())) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (cells.length < 5 || /^-+$/.test(cells[0].replace(/:/g, '')) || /^#$/.test(cells[0])) continue;
    rows.push({ file: cells[1].replace(/^`|`$/g, ''), action: cells[2].toLowerCase(), what: cells[3], why: cells.slice(4).join('|').trim() });
  }
  return rows;
}

// Paths that a CONTENT-BRIEF.md allows, from the backticked paths of its "## Files" section. A path ending in / is a folder.
export function allowedFromBrief(text) {
  const body = section(text, 'Files');
  if (!body) return [];
  return [...body.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim()).filter(Boolean);
}

const vague = (s) => !s || s.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean).length < 3;

// The whole check, on what git reports. Returns the list of problems (empty when it passes).
export function checkRun({ diff, branch, readFile, fileExists, isAncestor, root = '.' }) {
  const problems = [];
  const logs = diff.filter((d) => /^projects\/[^/]+\/agent-runs\/[^/]+\.md$/.test(d.path) && !/\/README\.md$/.test(d.path));
  const added = logs.filter((d) => d.status === 'A');
  if (!branch.startsWith('agent/')) problems.push(`The branch "${branch || '(unknown)'}" must start with agent/.`);
  if (added.length !== 1) {
    problems.push(added.length ? `The branch adds ${added.length} run logs (${added.map((d) => d.path).join(', ')}); one run per pull request.`
      : 'The run log is missing: add one new file projects/<project>/agent-runs/<date>-<task>-<n>.md (format: templates/AGENT-RUN-LOG.md).');
  }
  for (const d of logs) if (d.status !== 'A') problems.push(`${d.path}: an earlier run log was ${ACTIONS[d.status] || 'touched'}; run logs are never edited.`);
  if (added.length !== 1) return problems;

  const logPath = added[0].path;
  const project = logPath.split('/')[1];
  const pdir = `projects/${project}`;
  const index = `${pdir}/AGENT-RUNS.md`;
  const text = readFile(logPath).replace(/\r/g, '');
  const f = parseFields(text);

  for (const k of ['date', 'task', 'lane', 'branch', 'base']) if (!f[k]) problems.push(`${logPath}: the field "- ${k[0].toUpperCase()}${k.slice(1)}:" is missing or empty.`);
  if (f.date && !/^\d{4}-\d{2}-\d{2}$/.test(f.date)) problems.push(`${logPath}: Date must look like 2026-12-21.`);
  if (f.lane && !LANES.includes(f.lane.toLowerCase())) problems.push(`${logPath}: Lane must be "lessons" or "content", not "${f.lane}".`);
  if (f.branch && branch && f.branch !== branch) problems.push(`${logPath}: Branch says "${f.branch}", but this is branch "${branch}".`);
  if (f.task && !fileExists(`${pdir}/tasks/${f.task}/BRIEF.md`)) problems.push(`${logPath}: Task "${f.task}" has no ${pdir}/tasks/${f.task}/BRIEF.md.`);
  if (f.base && (!/^[0-9a-f]{7,40}$/.test(f.base) || !isAncestor(f.base))) problems.push(`${logPath}: Base "${f.base}" is not a commit this branch grew from.`);
  const report = section(text, 'Report');
  if (!report || report.length < 80) problems.push(`${logPath}: the "## Report" section is missing or too short (what you did, why, and the checks you ran with their result lines).`);

  const indexChange = diff.find((d) => d.path === index);
  const logName = logPath.split('/').pop();
  if (!indexChange) problems.push(`${index} does not list this run: add one row for ${logName}.`);
  else if (indexChange.status === 'D') problems.push(`${index} was deleted.`);
  else if (!readFile(index).includes(logName)) problems.push(`${index} has no row naming ${logName}.`);

  const lane = (f.lane || '').toLowerCase();
  let allowed = null;
  if (lane === 'content' && f.task) {
    const cb = `${pdir}/tasks/${f.task}/CONTENT-BRIEF.md`;
    if (!fileExists(cb)) problems.push(`The content lane needs ${cb}, and this task has none.`);
    else {
      allowed = allowedFromBrief(readFile(cb));
      if (!allowed.length) problems.push(`${cb} lists no files under "## Files".`);
    }
  }
  const product = `${pdir}/product/`;
  const touched = diff.filter((d) => d.path !== logPath && d.path !== index);
  for (const d of touched) {
    const p = d.path;
    if (!p.startsWith(product)) { problems.push(`${p}: outside the agent's area (only ${product}, the run log and ${index} may change).`); continue; }
    const rel = p.slice(product.length);
    if (/(^|\/)\.env($|\.)/.test(rel) && !/\.env\.example$/.test(rel)) problems.push(`${p}: a secrets file; the agent never changes it.`);
    else if (lane === 'lessons' && !rel.startsWith('content/academy/')) problems.push(`${p}: the lessons lane changes only ${product}content/academy/.`);
    else if (lane === 'content' && allowed && !allowed.some((a) => (a.endsWith('/') ? p.startsWith(a) || rel.startsWith(a) : p === a || rel === a))) {
      problems.push(`${p}: not listed under "## Files" in the task's CONTENT-BRIEF.md.`);
    }
  }

  const rows = parseFileRows(text);
  if (rows === null) problems.push(`${logPath}: the "## Files changed" table is missing.`);
  else {
    const want = new Map(touched.map((d) => [d.path, ACTIONS[d.status] || d.status]));
    const seen = new Set();
    rows.forEach((r, i) => {
      const n = `${logPath}, row ${i + 1}`;
      if (seen.has(r.file)) { problems.push(`${n}: ${r.file} is listed twice.`); return; }
      seen.add(r.file);
      if (!want.has(r.file)) { problems.push(`${n}: ${r.file} is listed, but the branch did not change it.`); return; }
      if (r.action !== want.get(r.file)) problems.push(`${n}: ${r.file} says "${r.action}", but the branch ${want.get(r.file)} it.`);
      if (vague(r.what)) problems.push(`${n}: "What changed" for ${r.file} is empty or too short.`);
      if (vague(r.why)) problems.push(`${n}: "Why" for ${r.file} is empty or too short.`);
    });
    for (const [p, a] of want) if (!seen.has(p)) problems.push(`${logPath}: ${p} was ${a} but has no row in "## Files changed".`);
    if (!touched.length) problems.push('The branch changes no product file.');
  }

  if (lane === 'content') {
    const mt = `${pdir}/MISTAKES-TO-AVOID.md`;
    const items = fileExists(mt) ? parseMistakes(readFile(mt).replace(/\r/g, '')) : [];
    if (items.length) {
      const answers = section(text, 'Mistakes check');
      if (!answers) problems.push(`${logPath}: the "## Mistakes check" section is missing (one row for every item of ${mt}).`);
      else {
        const list = items.map((it) => `${it.id}. ${it.text}`).join('\n');
        for (const p of checkAnswers(list, answers, join(root, product))) problems.push(`${logPath}, mistakes check: ${p}`);
      }
    }
  }
  return problems;
}

const main = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (main) {
  const opts = parseArgs(process.argv.slice(2));
  const git = (...a) => execFileSync('git', ['-C', opts.repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  let diff;
  try { diff = parseNameStatus(git('diff', '--name-status', '--no-renames', `${opts.base}...HEAD`)); }
  catch (e) { die(`git could not compare with ${opts.base}: ${String(e.stderr || e.message).trim()}`); }
  let branch = opts.branch;
  if (!branch) { try { branch = git('rev-parse', '--abbrev-ref', 'HEAD').trim(); } catch { branch = ''; } }
  const problems = checkRun({
    diff, branch, root: opts.repo,
    readFile: (p) => readFileSync(join(opts.repo, p), 'utf8'),
    fileExists: (p) => existsSync(join(opts.repo, p)),
    isAncestor: (c) => { try { git('merge-base', '--is-ancestor', c, 'HEAD'); return true; } catch { return false; } },
  });
  if (problems.length) {
    console.log(`Change log: FAILED, ${problems.length} problem(s).`);
    problems.forEach((p, i) => console.log(`${i + 1}. ${p}`));
    process.exit(1);
  }
  console.log(`Change log: PASSED. ${diff.length} file(s) compared with the run log.`);
}
