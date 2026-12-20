// The pictures lane of the change-log check (task 64, Part B, the owner's picks of 20 December 2026). Used by
// scripts/change-log-check.mjs for branches agent/pictures-<YYYYMMDD>-<n>. A pictures run may only:
//   - add pictures and their manifest entries under content/academy/pictures/<field>/<lesson>/;
//   - delete a stale picture (its entry's brief hash no longer matches the slot's English brief on main, or the slot
//     or lesson is gone) together with its entry;
//   - replace the picture and entry of a slot that REDO.json lists, and remove that slot's REDO.json entry (tries 1)
//     in the same change, so the queue stops offering it.
// Every new or changed entry comes with its picture file added or replaced; a slot with a tries-2 REDO.json entry
// gets no picture from the agent.
// Anything else (a lesson file, README.md, another entry changed or removed, a REDO.json entry added or edited) fails.
// The slot ids and the brief hash follow projects/sanad/product/src/modules/academy/pictures.ts (lessonPictureSlots,
// briefHash); scripts/agent-pictures.test.sh compares the two on the real lessons.
import { createHash } from 'node:crypto';

export const PICTURES_AREA = 'content/academy/pictures/';
export const MAKER = 'gemini-antigravity';

// agent/pictures-20261221-1 -> { date: '2026-12-21', n: 1 }; null for any other name.
export function picturesBranch(branch) {
  const m = /^agent\/pictures-(\d{4})(\d{2})(\d{2})-([1-9]\d{0,2})$/.exec(branch || '');
  return m ? { date: `${m[1]}-${m[2]}-${m[3]}`, n: Number(m[4]) } : null;
}

// The run log a pictures branch must add: agent-runs/<YYYY-MM-DD>-pictures-<n>.md, date and n from the branch name.
export function picturesLogName(branch) {
  const b = picturesBranch(branch);
  return b ? `${b.date}-pictures-${b.n}.md` : null;
}

export function briefHash(text) {
  const normalized = String(text).trim().replace(/\s+/g, ' ');
  return createHash('sha256').update(normalized, 'utf8').digest('hex').slice(0, 16);
}

// slot id -> English brief, as lessonPictureSlots in pictures.ts: image:<block>, steps:<block>:<step> (steps and order).
export function slotBriefs(lesson) {
  const out = new Map();
  (lesson?.blocks || []).forEach((block, i) => {
    if (block?.type === 'image' && block.picture) out.set(`image:${i}`, block.picture.brief);
    else if ((block?.type === 'steps' || block?.type === 'order') && Array.isArray(block.pictures)) {
      for (const p of block.pictures) if (p?.picture) out.set(`steps:${i}:${p.step}`, p.picture.brief);
    }
  });
  return out;
}

const parse = (text) => { try { return text === null ? null : JSON.parse(text); } catch { return undefined; } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const entriesOf = (m) => new Map((Array.isArray(m?.pictures) ? m.pictures : []).map((e) => [e?.slot, e]));
const redoKey = (e) => `${e?.lesson}|${e?.slot}`;

// diff: [{ status, path }] of the branch; readHead / readStart / readMain: a file's text on the branch / where the
// branch started / on main, or null. product: 'projects/<p>/product/'. made: the run log's "pictures made" count.
export function checkPictures({ diff, readHead, readStart, readMain, product, made }) {
  const problems = [];
  const area = `${product}${PICTURES_AREA}`;
  const lessonsDir = `${product}content/academy/lessons/`;
  const redoPath = `${area}REDO.json`;
  const inArea = diff.filter((d) => d.path.startsWith(area));
  for (const d of diff) {
    if (!d.path.startsWith(product)) continue;
    if (!d.path.startsWith(area)) problems.push(`${d.path}: the pictures lane changes only ${area} (no lesson or other product file).`);
  }

  // REDO.json: only entries removed, each for a slot this branch made a picture for (checked further down).
  const redoRaw = parse(readStart(redoPath));
  const redoStart = Array.isArray(redoRaw) ? redoRaw : [];
  const redoHead = parse(readHead(redoPath));
  let removedRedo = new Map();
  const redoTouched = inArea.some((d) => d.path === redoPath);
  if (redoTouched) {
    if (!Array.isArray(redoHead)) problems.push(`${redoPath}: must stay a JSON list (it was deleted or does not parse).`);
    else {
      const startKeys = new Map(redoStart.map((e) => [JSON.stringify(e), e]));
      for (const e of redoHead) if (!startKeys.has(JSON.stringify(e))) problems.push(`${redoPath}: the entry for ${redoKey(e).replace('|', ' ')} was added or edited; a pictures run only removes the entries of the slots it made again.`);
      const headKeys = new Set(redoHead.map((e) => JSON.stringify(e)));
      removedRedo = new Map(redoStart.filter((e) => !headKeys.has(JSON.stringify(e))).map((e) => [redoKey(e), e]));
      for (const e of removedRedo.values()) if (e.tries !== 1) problems.push(`${redoPath}: the entry for ${e.lesson} ${e.slot} has tries ${e.tries}; it is the owner's to redo, never the agent's.`);
    }
  }
  const redoSlots = new Map(redoStart.filter((e) => e?.tries === 1).map((e) => [redoKey(e), e]));
  const ownerSlots = new Set(redoStart.filter((e) => e?.tries !== 1).map(redoKey)); // tries 2: the owner's editor

  // Each lesson folder the branch touched: compare its manifest where the branch started with the branch's.
  const folders = new Map();
  for (const d of inArea) {
    if (d.path === redoPath) continue;
    const rel = d.path.slice(area.length).split('/');
    if (rel.length !== 3 || !/^[a-z0-9-]+$/.test(rel[0]) || !/^[a-z0-9-]+$/.test(rel[1]) || !(rel[2] === 'pictures.json' || /^(image-\d+|steps-\d+-\d+)\.webp$/.test(rel[2]))) {
      problems.push(`${d.path}: a pictures run adds only <field>/<lesson>/pictures.json and its <slot>.webp files (and REDO.json removals).`);
      continue;
    }
    const key = `${rel[0]}/${rel[1]}`;
    if (!folders.has(key)) folders.set(key, { field: rel[0], lesson: rel[1], files: [] });
    folders.get(key).files.push({ name: rel[2], status: d.status });
  }

  let madeCount = 0;
  const madeSlots = new Set();
  for (const { field, lesson, files } of folders.values()) {
    const dir = `${area}${field}/${lesson}/`;
    const start = parse(readStart(`${dir}pictures.json`));
    const head = parse(readHead(`${dir}pictures.json`));
    if (start === undefined) { problems.push(`${dir}pictures.json does not parse where the branch started; leave this lesson to the review.`); continue; }
    if (head === undefined || head === null) { problems.push(`${dir}pictures.json: must exist and parse on the branch.`); continue; }
    if (head.lesson !== lesson) problems.push(`${dir}pictures.json: "lesson" must be "${lesson}".`);
    const briefs = slotBriefs(parse(readMain(`${lessonsDir}${field}/${lesson}.en.json`)));
    const isStale = (e) => !briefs.has(e.slot) || briefHash(briefs.get(e.slot)) !== e.brief;
    const before = entriesOf(start);
    const after = entriesOf(head);
    const allowedFiles = new Map(); // file name -> what the branch may do with it
    for (const [slot, e] of before) {
      const redo = redoSlots.has(`${lesson}|${slot}`);
      if (!after.has(slot)) {
        if (isStale(e)) allowedFiles.set(e.file, 'D');
        else problems.push(`${dir}pictures.json: the entry for ${slot} was removed, but it still matches its slot; only stale pictures may be deleted.`);
      } else if (!same(after.get(slot), e)) {
        if (redo) { allowedFiles.set(e.file, 'AM'); madeSlots.add(`${lesson}|${slot}`); }
        else problems.push(`${dir}pictures.json: the existing entry for ${slot} was changed; a pictures run never changes an entry unless REDO.json lists its slot.`);
      }
    }
    for (const [slot, e] of after) {
      if (before.has(slot)) continue;
      allowedFiles.set(e?.file, 'A');
      madeSlots.add(`${lesson}|${slot}`);
    }
    const changed = new Set(files.filter((f) => f.status === 'A' || f.status === 'M').map((f) => f.name));
    for (const [slot, e] of after) {
      if (!madeSlots.has(`${lesson}|${slot}`)) continue;
      if (e?.maker !== MAKER) problems.push(`${dir}pictures.json: the new entry for ${slot} must have "maker": "${MAKER}".`);
      if (!changed.has(e?.file)) problems.push(`${dir}pictures.json: the entry for ${slot} is new or changed, but the branch adds or replaces no picture file ${e?.file}.`);
      if (ownerSlots.has(`${lesson}|${slot}`)) problems.push(`${dir}pictures.json: ${slot} has a REDO.json entry with tries 2; that slot is the owner's to redo, never the agent's.`);
    }
    for (const f of files) {
      if (f.name === 'pictures.json') continue;
      const may = allowedFiles.get(f.name) || '';
      if (f.status === 'D' && may !== 'D') problems.push(`${dir}${f.name}: deleted, but only a stale picture may be deleted (with its entry).`);
      else if (f.status === 'A' && !may.includes('A')) problems.push(`${dir}${f.name}: added, but no new entry in pictures.json names it.`);
      else if (f.status === 'M' && may !== 'AM') problems.push(`${dir}${f.name}: an existing picture was replaced, but REDO.json does not list its slot.`);
      if ((f.status === 'A' || f.status === 'M') && may.includes('A')) madeCount += 1;
    }
  }

  for (const key of madeSlots) {
    if (redoSlots.has(key) && !removedRedo.has(key)) problems.push(`${redoPath}: ${key.replace('|', ' ')} was made again; remove its entry from REDO.json in the same run.`);
  }
  for (const key of removedRedo.keys()) {
    if (!madeSlots.has(key)) problems.push(`${redoPath}: the entry for ${key.replace('|', ' ')} was removed, but the branch made no picture for that slot.`);
  }
  if (made === null) problems.push('The run log\'s "## Usage" part has no "- pictures made:" line with a number.');
  else if (made !== madeCount) problems.push(`The run log says ${made} picture(s) made, but the branch adds or replaces ${madeCount}.`);
  if (!inArea.length) problems.push('The branch changes nothing in the pictures folder.');
  return problems;
}
