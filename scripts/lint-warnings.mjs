#!/usr/bin/env node
// Lint warnings compared with main (the owner's rule, 20 December 2026: "Add the lint check"; MISTAKES-TO-AVOID item 17).
// A change may not add ESLint warnings: errors already fail `npm run lint`, warnings did not, and a worker could mark
// item 17 as avoided while adding some (task 22 did). Run with the product's checks (wf.sh run_checks, so in wf-check,
// GitHub's checks jobs and precheck on the computer) and in the remote agent's quick check (content lane).
//
// How it compares: only files whose text differs from main's copy (or that main does not have) are linted, each twice
// with the product's own ESLint and settings: once as it is now, once as it is on main. A file fails when it has more
// warnings of a rule than main's copy has of that rule. Counting per file and per rule means fixing a warning in one
// file (or of another rule) cannot hide a new one. Files the change did not touch are skipped: their warnings are
// main's, and linting them twice would only cost time.
//
//   node lint-warnings.mjs check <product folder> <main's product folder>
//     prints "lint-warning: <file>:<line>: <message> (<rule>)" for each warning of a rule that has more warnings than
//     on main, and a "note:" line when the lint settings differ from main; exit 1 if anything is new, 2 if it could
//     not run (no ESLint installed, no main copy), else 0.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const LINTABLE = /\.(c|m)?[jt]sx?$/;
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', 'coverage', 'playwright-report', 'test-results', 'dist', 'build', 'out', '.data', '.data-e2e']);
const SETTINGS = /^(eslint\.config\.[cm]?[jt]s|\.eslintrc[^/]*|\.eslintignore|package-lock\.json)$/;

function walk(dir, root, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name); const st = statSync(p);
    if (st.isDirectory()) walk(p, root, out); else out.push(relative(root, p).split('\\').join('/'));
  }
  return out;
}
const readOr = (f) => { try { return readFileSync(f, 'utf8'); } catch { return null; } };
// Warnings that say nothing about the code (a file no setting covers) are not counted.
const counted = (m) => m.severity === 1 && !/^File ignored\b/.test(m.message || '');
const ruleOf = (m) => m.ruleId || '(unused eslint-disable or no rule)';

async function check(product, main) {
  product = resolve(product); main = resolve(main);
  if (!existsSync(join(product, 'package.json'))) { console.log('note: no package.json, so there is nothing to lint.'); return 0; }
  if (!existsSync(main)) { console.log(`note: main's product folder is missing (${main}), so lint warnings were not compared.`); return 2; }
  let ESLint;
  try {
    // The product's own ESLint only (never one installed elsewhere on the machine): its version and settings count.
    if (!existsSync(join(product, 'node_modules', 'eslint', 'package.json'))) throw new Error('no node_modules/eslint');
    const req = createRequire(join(product, 'package.json'));
    ({ ESLint } = await import(pathToFileURL(req.resolve('eslint')).href));
  } catch (e) { console.log(`note: ESLint is not installed in the product (${e.message.split('\n')[0]}), so lint warnings were not compared.`); return 2; }
  const eslint = new ESLint({ cwd: product });

  const files = walk(product, product);
  const settings = files.filter((f) => SETTINGS.test(f) && readOr(join(product, f)) !== readOr(join(main, f)));
  if (settings.length) console.log(`note: ${settings.join(', ')} differ${settings.length === 1 ? 's' : ''} from main, so only the files this change touched were compared (the guard flags lint settings changes for the review).`);

  let changed = 0; let bad = 0;
  for (const f of files) {
    if (!LINTABLE.test(f)) continue;
    const abs = join(product, f);
    const now = readOr(abs); const before = readOr(join(main, f));
    if (now === null || now === before) continue;
    if (await eslint.isPathIgnored(abs)) continue;
    changed++;
    const [cur] = await eslint.lintText(now, { filePath: abs });
    const warnings = cur.messages.filter(counted);
    if (!warnings.length) continue;
    const old = {};
    if (before !== null) {
      const [res] = await eslint.lintText(before, { filePath: abs });
      for (const m of res.messages.filter(counted)) (old[ruleOf(m)] ||= []).push(m.message);
    }
    const byRule = {};
    for (const m of warnings) (byRule[ruleOf(m)] ||= []).push(m);
    for (const [rule, list] of Object.entries(byRule)) {
      const had = (old[rule] || []).length;
      if (list.length <= had) continue;
      bad += list.length - had;
      // The new ones are those whose text main's copy does not have (line numbers move, texts mostly do not).
      const left = [...(old[rule] || [])];
      const fresh = list.filter((m) => { const i = left.indexOf(m.message); if (i < 0) return true; left.splice(i, 1); return false; });
      const show = fresh.length === list.length - had ? fresh : list;
      const extra = show === list && had ? ` (${list.length} warnings of this rule in this file, main has ${had}; fix the new ones)` : '';
      for (const m of show) console.log(`lint-warning: ${f}:${m.line}: ${m.message.replace(/\s+/g, ' ')} (${rule})${extra}`);
    }
  }
  console.log(`lint warnings: ${changed} changed or new file(s) linted; ${bad ? `${bad} new warning(s)` : 'no new warnings'} compared with main.`);
  return bad ? 1 : 0;
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'check' && a && b) {
  check(a, b).then((code) => process.exit(code), (e) => { console.log(`note: the lint warning comparison stopped: ${e.message}`); process.exit(2); });
} else {
  console.log('Usage: node lint-warnings.mjs check <product folder> <main product folder>');
  process.exit(2);
}
