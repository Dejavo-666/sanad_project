#!/usr/bin/env node
// The change-log check for pull requests made by the remote Gemini agent in Antigravity (the owner's choice,
// 20 December 2026: "make organized logs of file changes on repo saved, to be checked").
//   node scripts/change-log-check.mjs [--base <ref>] [--branch <name>] [--repo <folder>] [--project <name>]
// Compares the branch's changes since it left <base> (default origin/main) with the run log the agent wrote:
//   - the branch is agent/<task> (lessons lane) or agent/<task>-content (content lane), for a task main has, or
//     agent/pictures-<YYYYMMDD>-<n> (pictures lane, task 64 Part B: the rules are in scripts/change-log-pictures.mjs);
//   - exactly one new run log, projects/<project>/agent-runs/<name>.md, and one new row for it in
//     projects/<project>/AGENT-RUNS.md, which loses no earlier line;
//   - the run log's fields (Date, Task, Lane, Branch, Base) match the branch, its report is filled in, and its file
//     table has one row for every file the branch added, changed or deleted, with the right action, and no other row;
//   - nothing changes outside the lane's area: the lessons lane only content/academy, the content lane only the
//     files its CONTENT-BRIEF.md (as main has it) lists, the pictures lane only content/academy/pictures (new pictures,
//     stale ones deleted, REDO.json slots replaced); never scripts, workflows, records, secrets, links or submodules;
//   - in the pictures lane, a "## Usage" part (started, ended, pictures made) whose count matches the branch;
//   - in the content lane, a mistakes check that answers every item of MISTAKES-TO-AVOID.md (scripts/mistakes-gate.mjs).
// The task's brief, content brief and mistakes list are read from <base>, never from the branch.
// Prints every problem, numbered; exit code 1 when there are any, 2 when it cannot run.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseMistakes, checkAnswers } from './mistakes-gate.mjs';
import { checkPictures, picturesBranch, picturesLogName } from './change-log-pictures.mjs';

const ACTIONS = { A: 'added', M: 'changed', D: 'deleted' };
const TASK = /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

const die = (msg) => { console.error(`ERROR: ${msg}`); process.exit(2); };

export function parseArgs(argv) {
  const opts = { base: 'origin/main', branch: process.env.GITHUB_HEAD_REF || '', repo: process.cwd(), project: 'sanad' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (['--base', '--branch', '--repo', '--project'].includes(a)) {
      const v = argv[i + 1];
      if (v === undefined) die(`${a} needs a value.`);
      opts[a.slice(2)] = v; i += 1;
    } else die(`Unknown option "${a}". Usage: change-log-check.mjs [--base <ref>] [--branch <name>] [--repo <folder>] [--project <name>]`);
  }
  if (!/^[a-z0-9-]+$/.test(opts.project)) die(`Bad project name "${opts.project}".`);
  return opts;
}

// Output of git diff --raw -z --no-renames: ":old new oldsha newsha S\0path\0", as [{ status, path, mode }].
export function parseRaw(text) {
  const parts = text.split('\0'); const out = [];
  for (let i = 0; i + 1 < parts.length; i += 2) {
    const meta = parts[i].replace(/^\n/, '');
    const m = meta.match(/^:(\d{6}) (\d{6}) \S+ \S+ ([A-Z])/);
    if (!m) break;
    out.push({ status: m[3], path: parts[i + 1], mode: m[3] === 'D' ? m[1] : m[2] });
  }
  return out;
}

// The branch name says the task and the lane: agent/<task> (lessons) or agent/<task>-content (content).
export function branchInfo(branch) {
  if (picturesBranch(branch)) return { task: 'pictures', lane: 'pictures' };
  const m = /^agent\/(.+)$/.exec(branch || '');
  if (!m) return null;
  const content = m[1].endsWith('-content');
  const task = content ? m[1].slice(0, -'-content'.length) : m[1];
  return TASK.test(task) ? { task, lane: content ? 'content' : 'lessons' } : null;
}

// The "- key: value" lines under "## Usage" (templates/AGENT-RUN-LOG.md), keys in lower case.
export function parseUsage(text) {
  const body = section(text, 'Usage');
  if (body === null) return null;
  const out = {};
  for (const line of body.split('\n')) {
    const m = line.match(/^- ([A-Za-z][A-Za-z -]*?):\s*(.*)$/);
    if (m && !(m[1].toLowerCase() in out)) out[m[1].toLowerCase()] = m[2].trim().replace(/^`|`$/g, '');
  }
  return out;
}

// The "- Field: value" lines at the top of a run log.
export function parseFields(text) {
  const fields = {};
  for (const line of text.split('\n')) {
    if (/^## /.test(line)) break;
    const m = line.match(/^- ([A-Za-z]+):\s*(.*)$/);
    if (m && !(m[1].toLowerCase() in fields)) fields[m[1].toLowerCase()] = m[2].trim().replace(/^`|`$/g, '');
  }
  return fields;
}

// The text under "## <title>" up to the next "## " heading; null when there is no such heading.
export function section(text, title) {
  const out = []; let found = false; let inside = false;
  for (const line of text.split('\n')) {
    if (/^## /.test(line)) {
      if (inside) break;
      inside = line.slice(3).trim().toLowerCase() === title.toLowerCase(); found = found || inside; continue;
    }
    if (inside) out.push(line);
  }
  return found ? out.join('\n').trim() : null;
}

// Rows of the "## Files changed" table: | # | File | Action | What changed | Why |
export function parseFileRows(text) {
  const body = section(text, 'Files changed');
  if (body === null) return null;
  const rows = [];
  for (const line of body.split('\n')) {
    if (!/^\|/.test(line.trim())) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (cells.length < 5 || /^[-:\s]+$/.test(cells[0]) || cells[0] === '#') continue;
    rows.push({ file: cells[1].replace(/^`|`$/g, ''), action: cells[2].toLowerCase(), what: cells[3], why: cells.slice(4).join('|').trim() });
  }
  return rows;
}

// Paths inside the product folder that a CONTENT-BRIEF.md allows: the backticked paths of its "## Files" section,
// written from the product folder or from the repository root. A path ending in / is a folder.
export function allowedFromBrief(text, product) {
  const body = section(text, 'Files');
  if (!body) return [];
  return [...body.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim())
    .map((a) => (a.startsWith(product) ? a.slice(product.length) : a))
    .filter((a) => a && !a.split('/').includes('..') && !a.startsWith('/'));
}

const vague = (s) => !s || s.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean).length < 3;

// The whole check. readHead/readBase return a file's text on the branch / on the base, or null when it is not there.
export function checkRun({ diff, branch, project = 'sanad', readHead, readBase, readStart = readBase, isAncestor, indexDeletions = 0, root = '.' }) {
  const problems = [];
  const pdir = `projects/${project}`;
  const product = `${pdir}/product/`;
  const index = `${pdir}/AGENT-RUNS.md`;
  const info = branchInfo(branch);
  if (!info) problems.push(`The branch "${branch || '(unknown)'}" must be agent/<task> (lessons), agent/<task>-content (content), with the task's folder name, for example agent/31-lessons-automotive-3-4, or agent/pictures-<YYYYMMDD>-<n> (pictures).`);
  else if (info.lane !== 'pictures' && readBase(`${pdir}/tasks/${info.task}/BRIEF.md`) === null) problems.push(`Task "${info.task}" (from the branch name) has no ${pdir}/tasks/${info.task}/BRIEF.md on main.`);

  const logs = diff.filter((d) => d.path.startsWith(`${pdir}/agent-runs/`) && /^[^/]+\.md$/.test(d.path.slice(`${pdir}/agent-runs/`.length)) && !d.path.endsWith('/README.md'));
  const added = logs.filter((d) => d.status === 'A');
  if (added.length !== 1) {
    problems.push(added.length ? `The branch adds ${added.length} run logs (${added.map((d) => d.path).join(', ')}); one run per pull request.`
      : `The run log is missing: add one new file ${pdir}/agent-runs/<date>-<task>-<n>.md (format: templates/AGENT-RUN-LOG.md).`);
  }
  for (const d of logs) if (d.status !== 'A') problems.push(`${d.path}: an earlier run log was ${ACTIONS[d.status] || 'touched'}; run logs are never edited.`);
  if (added.length !== 1) return problems;

  const logPath = added[0].path;
  const text = (readHead(logPath) || '').replace(/\r/g, '');
  const wantLog = info && info.lane === 'pictures' ? picturesLogName(branch) : null;
  if (wantLog && logPath !== `${pdir}/agent-runs/${wantLog}`) problems.push(`${logPath}: a pictures run log is named ${wantLog} (date and number from the branch name).`);
  const f = parseFields(text);
  for (const k of ['date', 'task', 'lane', 'branch', 'base']) if (!f[k]) problems.push(`${logPath}: the field "- ${k[0].toUpperCase()}${k.slice(1)}:" is missing or empty.`);
  if (f.date && !/^\d{4}-\d{2}-\d{2}$/.test(f.date)) problems.push(`${logPath}: Date must look like 2026-12-21.`);
  if (info && f.task && f.task !== info.task) problems.push(`${logPath}: Task says "${f.task}", but the branch is for "${info.task}".`);
  if (info && f.lane && f.lane.toLowerCase() !== info.lane) problems.push(`${logPath}: Lane says "${f.lane}", but the branch name makes it "${info.lane}".`);
  if (f.branch && f.branch !== branch) problems.push(`${logPath}: Branch says "${f.branch}", but this is branch "${branch}".`);
  if (f.base && (!/^[0-9a-f]{7,40}$/.test(f.base) || !isAncestor(f.base))) problems.push(`${logPath}: Base "${f.base}" is not a commit this branch grew from.`);
  const report = section(text, 'Report');
  if (!report || report.length < 80) problems.push(`${logPath}: the "## Report" section is missing or too short (what you did, why, and the checks you ran with their result lines).`);

  const indexChange = diff.find((d) => d.path === index);
  const logName = logPath.split('/').pop();
  if (!indexChange) problems.push(`${index} does not list this run: add one row for ${logName}.`);
  else if (indexChange.status !== 'M' && indexChange.status !== 'A') problems.push(`${index} was ${ACTIONS[indexChange.status] || 'replaced'}.`);
  else if (!(readHead(index) || '').includes(logName)) problems.push(`${index} has no row naming ${logName}.`);
  if (indexDeletions > 0) problems.push(`${index}: ${indexDeletions} earlier line(s) removed or changed; only add a row.`);

  const lane = info ? info.lane : '';
  let allowed = null;
  if (lane === 'content') {
    const cbPath = `${pdir}/tasks/${info.task}/CONTENT-BRIEF.md`;
    const cb = readBase(cbPath);
    if (cb === null) problems.push(`The content lane needs ${cbPath} on main, and this task has none.`);
    else {
      allowed = allowedFromBrief(cb.replace(/\r/g, ''), product);
      if (!allowed.length) problems.push(`${cbPath} lists no files under "## Files".`);
    }
  }
  const touched = diff.filter((d) => d.path !== logPath && d.path !== index);
  for (const d of touched) {
    const p = d.path;
    if (d.mode === '120000' || d.mode === '160000') { problems.push(`${p}: a link or submodule; the agent adds only plain files.`); continue; }
    if (!ACTIONS[d.status]) { problems.push(`${p}: changed its type (git status ${d.status}); the agent changes only file contents.`); continue; }
    if (!p.startsWith(product)) { problems.push(`${p}: outside the agent's area (only ${product}, the run log and ${index} may change).`); continue; }
    const rel = p.slice(product.length);
    if (/(^|\/)\.env($|\.)/.test(rel) && !/\.env\.example$/.test(rel)) problems.push(`${p}: a secrets file; the agent never changes it.`);
    else if (lane === 'lessons' && !rel.startsWith('content/academy/')) problems.push(`${p}: the lessons lane changes only ${product}content/academy/.`);
    else if (lane === 'content' && allowed && !allowed.some((a) => (a.endsWith('/') ? rel.startsWith(a) : rel === a))) {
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

  if (lane === 'pictures') {
    const usage = parseUsage(text);
    if (!usage) problems.push(`${logPath}: the "## Usage" part is missing (templates/AGENT-RUN-LOG.md).`);
    else for (const k of ['started', 'ended']) if (!/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(usage[k] || '')) problems.push(`${logPath}: Usage "- ${k}:" must be a UTC time like 2026-12-21 06:05.`);
    const made = usage && /^\d+$/.test(usage['pictures made'] || '') ? Number(usage['pictures made']) : null;
    problems.push(...checkPictures({ diff: touched, readHead, readStart, readMain: readBase, product, made }));
  }

  if (lane === 'content') {
    const mt = readBase(`${pdir}/MISTAKES-TO-AVOID.md`);
    const items = mt ? parseMistakes(mt.replace(/\r/g, '')) : [];
    if (items.length) {
      const answers = section(text, 'Mistakes check');
      if (!answers) problems.push(`${logPath}: the "## Mistakes check" section is missing (one row for every item of ${pdir}/MISTAKES-TO-AVOID.md).`);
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
  const git = (...a) => execFileSync('git', ['-C', opts.repo, '-c', 'core.quotePath=false', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  const show = (ref, p) => { try { return git('show', `${ref}:${p}`); } catch { return null; } };
  let diff; let mergeBase;
  try {
    mergeBase = git('merge-base', opts.base, 'HEAD').trim();
    diff = parseRaw(git('diff', '--raw', '-z', '--no-renames', '--no-abbrev', mergeBase, 'HEAD'));
  } catch (e) { die(`git could not compare with ${opts.base}: ${String(e.stderr || e.message).trim()}`); }
  let branch = opts.branch;
  if (!branch) { try { branch = git('rev-parse', '--abbrev-ref', 'HEAD').trim(); } catch { branch = ''; } }
  const index = `projects/${opts.project}/AGENT-RUNS.md`;
  let indexDeletions = 0;
  try { indexDeletions = Number(git('diff', '--numstat', mergeBase, 'HEAD', '--', index).split('\t')[1]) || 0; } catch { indexDeletions = 0; }
  const problems = checkRun({
    diff, branch, project: opts.project, indexDeletions, root: opts.repo,
    readHead: (p) => show('HEAD', p),
    readBase: (p) => show(opts.base, p),
    readStart: (p) => show(mergeBase, p),
    isAncestor: (c) => { try { git('merge-base', '--is-ancestor', c, 'HEAD'); return true; } catch { return false; } },
  });
  if (problems.length) {
    console.log(`Change log: FAILED, ${problems.length} problem(s).`);
    problems.forEach((p, i) => console.log(`${i + 1}. ${p}`));
    process.exit(1);
  }
  console.log(`Change log: PASSED. ${diff.length} file(s) compared with the run log.`);
}
