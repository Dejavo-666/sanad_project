// The "text-filter" part of scripts/repeat-checks.mjs, which copies this file next to the product for one run.
// A function "looks for words" when a sentence with one of its own words gives true (or a longer list) and the same
// sentence with a harmless word does not. The same word written with a hidden character must then give the same answer.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { it } from 'vitest';

type Target = { file: string; fns: { name: string; line: number }[]; words: string[] };
const ARABIC = /[\u0621-\u064a]/;
const HARMLESS = { ar: ['طاولة', 'كتاب'], en: ['table', 'paper'] };
const sentence = (word: string) => (ARABIC.test(word) ? `مرحبا بكم ${word} اليوم` : `Hello everyone ${word} today`);

// The longest word gets the mark in its middle, so short joining words stay as they are.
function inside(phrase: string, mark: string): string {
  const parts = phrase.split(' ');
  const at = parts.reduce((best, w, i) => (w.length > (parts[best] ?? '').length ? i : best), 0);
  const w = parts[at] ?? ''; const mid = Math.floor(w.length / 2);
  parts[at] = w.slice(0, mid) + mark + w.slice(mid);
  return parts.join(' ');
}

const WAYS: { name: string; arabicOnly?: boolean; write: (w: string) => string }[] = [
  ...([['U+2060 word joiner', '\u2060'], ['U+200B zero-width space', '\u200b'], ['U+061C Arabic letter mark', '\u061c'],
    ['U+200F direction mark', '\u200f'], ['U+00AD soft hyphen', '\u00ad']] as const).map(([name, mark]) => ({ name: `a hidden character inside the word (${name})`, write: (w: string) => inside(w, mark) })),
  { name: 'tatweel inside the word (ـ)', arabicOnly: true, write: (w) => inside(w, '\u0640') },
  { name: 'a haraka inside the word (fatha)', arabicOnly: true, write: (w) => inside(w, '\u064e') },
  { name: 'a plain alef for أ, إ or آ', arabicOnly: true, write: (w) => w.replace(/[أإآ]/g, 'ا') },
  { name: '"و" attached in front', arabicOnly: true, write: (w) => (w.startsWith('و') ? w : `و${w}`) },
];

const amount = (value: unknown): number | null =>
  value === true ? 1 : value === false ? 0 : Array.isArray(value) ? value.length : value instanceof Set ? value.size : null;

it('text filters find their own words however they are typed', { timeout: 220_000 }, async () => {
  const targets = JSON.parse(readFileSync(process.env.WF_PROBE_TARGETS ?? '', 'utf8')) as Target[];
  const root = process.env.WF_PROBE_ROOT ?? process.cwd();
  const hits: unknown[] = []; const skipped: string[] = []; let filters = 0;
  for (const target of targets) {
    let mod: Record<string, unknown>;
    try { mod = (await import(/* @vite-ignore */ pathToFileURL(join(root, target.file)).href)) as Record<string, unknown>; } catch (error) {
      skipped.push(`${target.file} (it could not be loaded: ${String(error).split('\n')[0]?.slice(0, 120)})`); continue;
    }
    for (const { name, line } of target.fns) {
      const fn = mod[name] as ((text: string) => unknown) | undefined;
      if (typeof fn !== 'function') continue;
      const ask = (text: string): number | null => { try { return amount(fn(text)); } catch { return null; } };
      const plain = { ar: HARMLESS.ar.map((w) => ask(sentence(w))), en: HARMLESS.en.map((w) => ask(sentence(w))) };
      if ([...plain.ar, ...plain.en].some((n) => n === null)) continue;
      const floor = (w: string) => Math.max(...(plain[ARABIC.test(w) ? 'ar' : 'en'] as number[]));
      const found = target.words.filter((w) => (ask(sentence(w)) ?? 0) > floor(w)).slice(0, 60);
      if (found.length === 0) continue;
      filters += 1;
      const missed = WAYS.flatMap((way) => {
        const usable = found.filter((w) => (!way.arabicOnly || ARABIC.test(w)) && way.write(w) !== w);
        const lost = usable.filter((w) => (ask(sentence(way.write(w))) ?? 0) <= floor(w));
        // One odd word can be deliberate; a way of typing that hides most of them is a hole.
        return lost.length > 0 && lost.length * 2 >= usable.length ? [{ way: way.name, lost }] : [];
      });
      for (const { way, lost } of missed) {
        hits.push({ file: target.file, line, rule: 'text-filter', what: `${name} ${way}`, name, word: lost[0], way });
      }
    }
  }
  writeFileSync(process.env.WF_PROBE_RESULT ?? '', JSON.stringify({ hits, skipped, filters }));
});
