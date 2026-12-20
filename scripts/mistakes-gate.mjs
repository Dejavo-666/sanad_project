#!/usr/bin/env node
// The forced mistakes check (the owner's rule, 18 December 2026: "we want all mistakes to be emphasized" and
// "forced in the workers check before it moves to the tester").
//   node mistakes-gate.mjs list <MISTAKES-TO-AVOID.md>
//       prints every item with a fixed id: M1, M2, ... for the numbered items, R1, R2, ... for "Added by reviews".
//       wf.sh saves it as .handoff/MISTAKES-LIST.md and puts it at the top and at the end of the worker's prompt.
//   node mistakes-gate.mjs check <MISTAKES-LIST.md> <MISTAKES-CHECK.md> <product folder>
//       the gate: the worker's MISTAKES-CHECK.md must answer every id once, with "avoided" and its proof (a product
//       file that exists, or a passed wf-check), or "n/a" and why. Prints the problems; exit code 1 when there are any.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const die = (msg) => { console.error(`ERROR: ${msg}`); process.exit(2); };
const read = (f) => { try { return readFileSync(f, 'utf8').replace(/\r/g, ''); } catch { die(`Cannot read ${f}`); } };

// Items of MISTAKES-TO-AVOID.md: "N. text" (continued on indented lines) and, under "## Added by reviews", "- text".
export function parseMistakes(text) {
  const items = []; let cur = null; let reviews = false; let r = 0;
  for (const line of text.split('\n')) {
    if (/^## /.test(line)) { cur = null; reviews = /^## Added by reviews/i.test(line); continue; }
    let m;
    if (!reviews && (m = line.match(/^(\d+)\.\s+(.*)$/))) { cur = { id: `M${m[1]}`, text: m[2].trim() }; items.push(cur); continue; }
    if (reviews && (m = line.match(/^- (.*)$/))) { r += 1; cur = { id: `R${r}`, text: m[1].trim() }; items.push(cur); continue; }
    if (cur && /^\s+\S/.test(line)) { cur.text += ` ${line.trim()}`; continue; }
    if (!line.trim()) cur = null;
  }
  return items;
}

// Words that carry no proof on their own.
const STOP = new Set(('a an the this that these those it its is are was were be been to of in on for and or but not no ' +
  'any all every each my our we i you there here as at by with from so do does did done has have had applies apply ' +
  'applicable relevant task tasks round item items mistake mistakes yes ok okay n/a na none followed avoided checked ' +
  'see above same also only just').split(' '));
const VAGUE = /\b(see above|same as (above|before|m\d+|r\d+)|as above|ditto|tbd|todo|will check later)\b|^\W*etc\W*$/i;
const PATH = /(?:^|[\s`'"(\[])(\/?(?:[\w@.()[\]-]+\/)+[\w@.()[\]-]+\.[a-z]{1,5})(?::\d+)?/gi;

const contentWords = (t) => t.toLowerCase().replace(/[`*_|]/g, ' ').split(/[^\p{L}\p{N}/.-]+/u)
  .filter((w) => w.length > 1 && !STOP.has(w));

function citedPaths(t) { const out = []; let m; PATH.lastIndex = 0; while ((m = PATH.exec(t))) out.push(m[1]); return out; }

export function checkAnswers(listText, checkText, productDir) {
  const ids = [...listText.matchAll(/^([MR]\d+)\. /gm)].map((m) => m[1]);
  if (!ids.length) return ['MISTAKES-LIST.md has no items, so nothing can be checked (a workflow problem, not yours).'];
  const rows = new Map(); const problems = []; const seenText = new Map();
  for (const line of checkText.split('\n')) {
    let cells = line.split('|').map((c) => c.trim().replace(/^[*`]+|[*`]+$/g, ''));
    // A row may lack its leading pipe ("M3 | avoided | ..."): line the cells up as if it had one.
    if (/^[MR]\d+$/i.test(cells[0])) cells = ['', ...cells, ''];
    if (cells.length < 4 || !/^[MR]\d+$/i.test(cells[1])) continue;
    const id = cells[1].toUpperCase(); const status = cells[2].toLowerCase().replace(/[*`.]/g, '').trim();
    const why = cells.slice(3, -1).join(' | ').trim() || cells[3];
    if (rows.has(id)) { problems.push(`${id}: answered more than once. Keep one row per item.`); continue; }
    rows.set(id, { status, why });
  }
  for (const id of ids) {
    const row = rows.get(id);
    if (!row) { problems.push(`${id}: missing. Every item needs its own row.`); continue; }
    const { status, why } = row; const words = contentWords(why);
    if (status !== 'avoided' && status !== 'n/a') { problems.push(`${id}: the status is "${status}". Write exactly "avoided" or "n/a".`); continue; }
    if (!why || VAGUE.test(why)) { problems.push(`${id}: the answer is empty or vague ("${why.slice(0, 60)}"). Say what you did, with its file, for this item.`); continue; }
    const key = why.toLowerCase().replace(/\s+/g, ' ');
    seenText.set(key, [...(seenText.get(key) || []), id]);
    if (status === 'n/a') {
      if (words.length < 3) problems.push(`${id}: "n/a" needs a reason that says why this task cannot make this mistake (at least a short sentence). Got: "${why.slice(0, 60)}".`);
      continue;
    }
    if (words.length < 4) { problems.push(`${id}: "avoided" needs a short sentence of proof. Got: "${why.slice(0, 60)}".`); continue; }
    const paths = citedPaths(why);
    const real = paths.filter((p) => !p.split(/[\\/]/).includes('..') && existsSync(join(productDir, p.replace(/^(?:\/|[A-Za-z]:[\\/]).*?\/product\//, '').replace(/^projects\/[^/]+\/product\//, ''))));
    const ranChecks = /\bwf-check\b/i.test(why) && /\bpass(ed|es)?\b/i.test(why);
    if (!real.length && !ranChecks) {
      problems.push(paths.length
        ? `${id}: the proof names ${paths.slice(0, 3).join(', ')}, but no such file is in the product folder. Name a real file (path from the product folder).`
        : `${id}: "avoided" needs proof: the product file or test that shows it (path from the product folder), or the wf-check run that passed.`);
    }
  }
  for (const [id] of rows) if (!ids.includes(id)) problems.push(`${id}: there is no such item in the list. Use the ids of MISTAKES-LIST.md.`);
  for (const [, same] of seenText) {
    if (same.length > 2) problems.push(`${same.join(', ')}: the same answer is copied to ${same.length} items. Answer each item for itself.`);
  }
  return problems;
}

const [cmd, ...args] = process.argv.slice(2);
const main = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (!main) { /* imported */ } else if (cmd === 'list') {
  if (args.length !== 1) die('Usage: list <MISTAKES-TO-AVOID.md>');
  const items = parseMistakes(read(args[0]));
  if (!items.length) die('No items found.');
  for (const it of items) console.log(`${it.id}. ${it.text}`);
} else if (cmd === 'check') {
  if (args.length !== 3) die('Usage: check <MISTAKES-LIST.md> <MISTAKES-CHECK.md> <product folder>');
  const list = read(args[0]); const n = [...list.matchAll(/^[MR]\d+\. /gm)].length;
  if (!existsSync(args[1])) { console.log('- MISTAKES-CHECK.md is missing. Write it: one row for every item of the list.'); process.exit(1); }
  const problems = checkAnswers(list, read(args[1]), args[2]);
  if (problems.length) { for (const p of problems) console.log(`- ${p}`); process.exit(1); }
  console.log(`MISTAKES-CHECK.md: all ${n} items answered.`);
} else {
  die('Usage: list <MISTAKES-TO-AVOID.md> | check <MISTAKES-LIST.md> <MISTAKES-CHECK.md> <product folder>');
}
