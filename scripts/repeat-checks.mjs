#!/usr/bin/env node
// Automatic checks for mistakes that came back in several tasks although MISTAKES-TO-AVOID.md lists them (the owner's
// rule, 22 December 2026: "just for the repeated mistakes"; used from task 27 on). Run with the product's checks
// (wf.sh run_checks, so in wf-check, GitHub's checks jobs and precheck). The worker does not have to do anything.
// Only what a change adds counts: the same scan runs on main's copy, and what main already has is not reported.
//   hidden-marks    a pattern that strips some invisible characters but not all of them (item 8)
//   arabic-boundary \b next to an Arabic letter: \b knows only Latin letters, so the pattern never matches (item 7)
//   arabic-search   a hand-written PostgreSQL text query, which misses "ال", "و" and endings; the shared
//                   buildWordTsQuery (src/modules/search/word-query.ts) knows them (item 7)
//   digits          a number format or message with Arabic-Indic digits, while the app shows Latin ones (task 64's item)
//   plural          an Arabic count without its dual, few and many forms, or "zero {" in English (tasks 22 and 23)
//   screen-text     visible text written in a component instead of the message files (item 4)
//   text-filter     (scripts/repeat-probe.test.ts) runs each new or changed exported function that looks for words in a
//                   text, with its own words: written plainly it finds them, so it must also find them with a hidden
//                   character, tatweel, harakat, a plain alef or an attached "و" (items 7 and 8)
// A line that is right as it is can carry a comment "wf-ok: <a reason of four words or more>" on it or on the line
// above (message files cannot); the guard flags those for the review.
//   node repeat-checks.mjs check <product folder> <main's product folder>
//        prints "repeat: <file>:<line>: <problem>"; exit 1 if anything is new, 2 if it could not run, else 0
//   node repeat-checks.mjs list <product folder>      prints everything the product has now
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, cpSync, symlinkSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKIP_DIRS = new Set(['node_modules', '.next', '.git']);
const WF_OK = /wf-ok:\s*\S+(\s+\S+){3,}/;
const AR = '\\u0621-\\u064a\\u066e-\\u06d3';
// U+2061 to U+2064 (invisible maths signs) are not asked for: nobody types them by accident or to slip past a word list.
const HIDDEN = [0x00ad, 0x061c, 0x200b, 0x200c, 0x200d, 0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2060,
  0x2066, 0x2067, 0x2068, 0x2069, 0xfeff];
const HIDDEN_CLASS = '[\\u00AD\\u061C\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u2069\\uFEFF]';
const TEXT_ATTRS = new Set(['alt', 'title', 'placeholder', 'label', 'aria-label', 'aria-description', 'aria-placeholder', 'aria-roledescription', 'aria-valuetext']);

function walk(dir, root, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, root, out); else out.push(relative(root, p).split('\\').join('/'));
  }
  return out;
}
const read = (f) => readFileSync(f, 'utf8');
const short = (s) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > 70 ? `${t.slice(0, 67)}...` : t; };

// The invisible characters a pattern leaves in, when it strips at least one zero-width character or direction mark.
function hiddenGaps(pattern) {
  const gaps = [];
  for (const [cls] of pattern.matchAll(/\[(?:\\.|[^\]\\])*\]/g)) {
    if (cls.startsWith('[^')) continue;
    let re; try { re = new RegExp(cls, 'u'); } catch { try { re = new RegExp(cls); } catch { continue; } }
    if (![0x200b, 0x200e, 0x200f].some((c) => re.test(String.fromCodePoint(c)))) continue;
    const left = HIDDEN.filter((c) => !re.test(String.fromCodePoint(c)));
    if (left.length) gaps.push({ cls, left });
  }
  return gaps;
}

// True when a \b in the pattern touches an Arabic letter, directly or as the start or end of a branch of a group.
function arabicBoundary(p) {
  const letter = new RegExp(`[${AR}]`);
  const pairs = []; const open = []; let cls = false;
  for (let i = 0; i < p.length; i++) {
    if (p[i] === '\\') { i++; continue; }
    if (cls) { if (p[i] === ']') cls = false; continue; }
    if (p[i] === '[') cls = true; else if (p[i] === '(') open.push(i); else if (p[i] === ')') pairs.push([open.pop(), i]);
  }
  const branches = (a, b) => {
    const out = []; let depth = 0; let from = a + 1;
    for (let i = a + 1; i < b; i++) {
      if (p[i] === '\\') { i++; continue; }
      if (p[i] === '(') depth++; else if (p[i] === ')') depth--; else if (p[i] === '|' && !depth) { out.push(p.slice(from, i)); from = i + 1; }
    }
    out.push(p.slice(from, b)); out[0] = out[0].replace(/^\?(?::|<?[=!]|<\w+>)/, ''); return out;
  };
  for (let i = 0; i < p.length - 1; i++) {
    if (p[i] !== '\\') continue;
    if (p[i + 1] !== 'b') { i++; continue; }
    const next = p[i + 2] || ''; const prev = p[i - 1] || '';
    if (letter.test(next) || letter.test(prev)) return true;
    const after = next === '(' && pairs.find(([a]) => a === i + 2);
    if (after && branches(...after).some((x) => letter.test(x[0] || ''))) return true;
    const before = prev === ')' && pairs.find(([, b]) => b === i - 1);
    if (before && branches(...before).some((x) => letter.test(x[x.length - 1] || ''))) return true;
    i++;
  }
  return false;
}

const digitsOf = (locale) => { try { return new Intl.NumberFormat(locale).resolvedOptions().numberingSystem; } catch { return null; } };

function scanCode(ts, file, text, add) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lines = text.split('\n');
  const report = (node, rule, what, detail) => {
    const ln = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
    if (WF_OK.test(`${lines[ln - 1] || ''}\n${lines[ln]}`)) return;
    add({ file, line: ln + 1, rule, what, detail });
  };
  const words = (s) => /[A-Za-z]{2,}/.test(s.replace(/&\w+;/g, '')) || new RegExp(`[${AR}]{2,}`).test(s);
  const showcase = /\/design\//.test(file); // the component gallery, which users do not open
  const pattern = (node, src) => {
    for (const g of hiddenGaps(src)) {
      const left = g.left.map((c) => `U+${c.toString(16).toUpperCase().padStart(4, '0')}`);
      report(node, 'hidden-marks', g.cls, `this pattern strips some invisible characters but leaves ${left.slice(0, 5).join(', ')}${left.length > 5 ? ` and ${left.length - 5} more` : ''}, so one of them inside a word gets past the check. Use a shared normaliser that removes them all, or ${HIDDEN_CLASS} (mistake M8)`);
    }
    if (arabicBoundary(src)) report(node, 'arabic-boundary', src, `\\b next to an Arabic letter never matches (it knows only Latin letters). Use (?<!\\p{L}) and (?!\\p{L}) with the u flag, or the shared src/modules/safety/word-match.ts (mistake M7)`);
  };
  const visit = (node) => {
    if (ts.isRegularExpressionLiteral(node)) pattern(node, node.text.slice(1, node.text.lastIndexOf('/')));
    else if (ts.isStringLiteralLike(node)) {
      const p = node.parent;
      if (p && ts.isNewExpression(p) && p.expression.getText(sf) === 'RegExp') pattern(node, node.text);
      if (/^ar-[A-Za-z0-9-]+$/.test(node.text)) {
        const d = digitsOf(node.text);
        if (d && d !== digitsOf('ar')) report(node, 'digits', node.text, `the locale "${node.text}" writes numbers as ${new Intl.NumberFormat(node.text).format(25)}, but the app's messages ("ar") write 25, so one screen shows both. Format with the locale "ar" or next-intl's formatter (mistakes list, task 64)`);
      }
    }
    if ((ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && file !== 'src/modules/search/word-query.ts') {
      for (const m of node.text.matchAll(/\b(?:(?:web|phrase|plain)\w*_)?to_tsquery\s*\(|\b\w+to_tsquery\s*\(/g)) report(node, 'arabic-search', m[0], `a hand-written ${m[0].replace(/\W+$/, '')} finds an Arabic word only in the exact form typed, so "خرطوشة" misses "الخرطوشة" (or the reverse). Build the query with buildWordTsQuery from src/modules/search/word-query.ts, and test with and without "ال" (mistake M7)`);
    }
    if (file.endsWith('.tsx') && !showcase) {
      const say = (n, s) => report(n, 'screen-text', short(s), `"${short(s)}" is written in the component, so it stays in one language. Put it in messages/en and messages/ar (mistake M4)`);
      const translate = (n) => { for (let q = n.parent; q; q = q.parent) if (ts.isJsxElement(q) && q.openingElement.attributes.properties.some((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === 'translate')) return true; return false; };
      if (ts.isJsxText(node) && words(node.text) && !translate(node)) say(node, node.text);
      if (ts.isJsxAttribute(node) && TEXT_ATTRS.has(node.name.getText(sf)) && node.initializer) {
        const v = ts.isStringLiteral(node.initializer) ? node.initializer : ts.isJsxExpression(node.initializer) && node.initializer.expression && ts.isStringLiteralLike(node.initializer.expression) ? node.initializer.expression : null;
        if (v && words(v.text)) say(v, v.text);
      }
      if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent) && node.expression) {
        // {locale === 'ar' ? 'نص' : 'text'} and {'text'} shown as they are
        const shown = (e) => { if (ts.isParenthesizedExpression(e)) shown(e.expression); else if (ts.isConditionalExpression(e)) { shown(e.whenTrue); shown(e.whenFalse); } else if (ts.isStringLiteralLike(e) && words(e.text)) say(e, e.text); };
        shown(node.expression);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

function scanMessages(icu, file, text, add) {
  let data; try { data = JSON.parse(text); } catch { return; } // `npm run test` reports a broken message file
  const ar = file.startsWith('messages/ar/'); const lines = text.split('\n');
  const flat = (o, path) => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string') one([...path, k], v); else if (v && typeof v === 'object') flat(v, [...path, k]); } };
  const one = (path, v) => {
    const key = path.join('.');
    const at = lines.findIndex((l) => l.includes(`"${path.at(-1)}"`) && l.includes(JSON.stringify(v).slice(1, 30)));
    const report = (rule, detail) => add({ file, line: at + 1 || 1, rule, what: key, detail: `${key}: ${detail}` });
    if (ar && /[\u0660-\u0669\u06f0-\u06f9]/.test(v)) report('digits', 'this message has Arabic-Indic digits, but the app shows Latin ones (25), so one screen shows both. Write Latin digits (mistakes list, task 64)');
    let ast; try { ast = icu.parse(v); } catch { return; } // a message that does not parse fails its screen's tests
    const visit = (els) => {
      for (const e of els) {
        if (e.type === icu.TYPE.plural) {
          const has = (...ks) => ks.some((k) => k in e.options);
          if (!ar && has('zero') && e.pluralType !== 'ordinal') report('plural', 'English never uses a "zero" branch; write "=0" (mistakes list, task 22)');
          if (ar && e.pluralType !== 'ordinal') {
            const missing = [!has('two', '=2') && 'two', !has('few') && 'few', !has('many') && 'many'].filter(Boolean);
            // Without a number or a counted word that changes ("other" the same as every form given) nothing can be wrong.
            const forms = new Set(Object.entries(e.options).filter(([k]) => k !== '=0' && k !== 'zero').map(([, o]) => JSON.stringify(o.value)));
            if (missing.length && (forms.size > 1 || e.options.other?.value.some((x) => x.type === icu.TYPE.pound))) report('plural', `the Arabic count of "${e.value}" has no ${missing.join(', ')} form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). Add two, few and many (mistakes list, task 23)`);
          }
        }
        if (e.options) for (const o of Object.values(e.options)) visit(o.value);
        if (e.children) visit(e.children);
      }
    };
    visit(ast);
  };
  flat(data, []);
}

function tools(product) {
  const req = createRequire(join(product, 'package.json'));
  const own = (name) => { if (!existsSync(join(product, 'node_modules', ...name.split('/'), 'package.json'))) throw new Error(`no ${name} installed`); return req(name); };
  return { ts: own('typescript'), icu: own('@formatjs/icu-messageformat-parser') };
}

function scan(product, { ts, icu }) {
  const hits = []; const add = (h) => hits.push(h);
  for (const f of walk(join(product, 'src'), product)) if (/\.tsx?$/.test(f) && !/\.(test|spec|d)\.tsx?$/.test(f)) scanCode(ts, f, read(join(product, f)), add);
  for (const f of walk(join(product, 'messages'), product)) if (f.endsWith('.json')) scanMessages(icu, f, read(join(product, f)), add);
  return hits;
}

// What the product has beyond main: per rule and text, so code moved to another file is not new; one more copy is.
function beyond(now, before) {
  const left = new Map(); const id = (h, f) => `${h.rule}\n${h.what}\n${f}`;
  const put = (k) => left.set(k, (left.get(k) || 0) + 1);
  const take = (k) => { const n = left.get(k) || 0; if (n) left.set(k, n - 1); return n > 0; };
  for (const h of before) put(id(h, h.file));
  const rest = now.filter((h) => !take(id(h, h.file)));
  const spare = new Map();
  for (const [k, n] of left) { const [rule, what] = k.split('\n'); const s = `${rule}\n${what}`; spare.set(s, (spare.get(s) || 0) + n); }
  return rest.filter((h) => { const s = `${h.rule}\n${h.what}`; const n = spare.get(s) || 0; if (n) spare.set(s, n - 1); return !n; });
}

// Exported functions with one text argument, and the words in their file and in what it imports from the product.
function filterTargets(product, { ts }, only) {
  const find = (from, spec) => {
    const base = spec.startsWith('@/') ? join('src', spec.slice(2)) : spec.startsWith('.') ? join(dirname(from), spec) : null;
    if (!base) return null;
    return ['', '.ts', '.tsx', '/index.ts'].map((e) => (base + e).split('\\').join('/')).find((p) => existsSync(join(product, p)) && statSync(join(product, p)).isFile()) || null;
  };
  const parse = (f) => ts.createSourceFile(f, read(join(product, f)), ts.ScriptTarget.Latest, true);
  const wordy = (s) => s.length <= 40 && new RegExp(`^[A-Za-z${AR}' ]+$`).test(s) && new RegExp(`[A-Za-z]{4}|[${AR}]{3}`).test(s) && s === s.trim() && s.split(' ').length <= 4;
  const strings = (f, out) => {
    if (f.endsWith('.json')) { const go = (v) => { if (typeof v === 'string') { if (wordy(v)) out.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(go); }; try { go(JSON.parse(read(join(product, f)))); } catch { /* wf-ok: npm run test reports broken JSON */ } return; }
    const go = (n) => { if (ts.isStringLiteralLike(n) && !ts.isImportDeclaration(n.parent) && wordy(n.text)) out.add(n.text); ts.forEachChild(n, go); }; go(parse(f));
  };
  const out = [];
  for (const file of only) {
    const sf = parse(file); const fns = []; const imports = [];
    const takes = (fn) => fn.parameters.length > 0 && fn.parameters[0].type && /^string( \| (null|undefined))*$/.test(fn.parameters[0].type.getText(sf)) &&
      fn.parameters.slice(1).every((p) => p.questionToken || p.initializer) && !fn.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword) && !/^Promise\b/.test(fn.type?.getText(sf) || '');
    const exported = (n) => n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    for (const s of sf.statements) {
      if (ts.isImportDeclaration(s)) { const p = find(file, s.moduleSpecifier.text); if (p) imports.push(p); }
      if (!exported(s)) continue;
      if (ts.isFunctionDeclaration(s) && s.name && takes(s)) fns.push({ name: s.name.text, line: sf.getLineAndCharacterOfPosition(s.getStart(sf)).line + 1 });
      if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)) && takes(d.initializer)) fns.push({ name: d.name.getText(sf), line: sf.getLineAndCharacterOfPosition(s.getStart(sf)).line + 1 });
    }
    if (!fns.length) continue;
    const words = new Set(); for (const f of [file, ...imports]) strings(f, words);
    if (words.size) out.push({ file, fns, words: [...words].slice(0, 1500) });
  }
  return out;
}

// Runs scripts/repeat-probe.test.ts with the product's own Vitest settings; returns its findings, or a note.
function probe(product, targets) {
  if (!targets.length) return { hits: [] };
  if (!existsSync(join(product, 'node_modules', 'vitest', 'package.json')) || !existsSync(join(product, 'vitest.config.ts'))) return { hits: [], note: 'Vitest is not installed in the product, so the text filters were not run' };
  const dir = mkdtempSync(join(tmpdir(), 'wf-repeat-')); const list = join(dir, 'targets.json'); const result = join(dir, 'result.json');
  const test = join(product, 'wf-repeat-probe.test.ts'); const conf = join(product, 'wf-repeat-probe.config.ts');
  try {
    writeFileSync(list, JSON.stringify(targets)); copyFileSync(join(HERE, 'repeat-probe.test.ts'), test);
    writeFileSync(conf, "import base from './vitest.config';\nconst b: any = base;\nexport default { ...b, test: { ...b.test, include: ['wf-repeat-probe.test.ts'] } };\n");
    const env = { ...process.env, WF_PROBE_TARGETS: list, WF_PROBE_RESULT: result, WF_PROBE_ROOT: product };
    for (const k of ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'OPENCODE_API_KEY', 'DEEPSEEK_API_KEY', 'DATABASE_URL']) delete env[k];
    const r = spawnSync(process.execPath, [join(product, 'node_modules', 'vitest', 'vitest.mjs'), 'run', '--config', conf, '--root', product], { cwd: product, env, encoding: 'utf8', timeout: 240000 });
    if (!existsSync(result)) return { hits: [], note: `the text filters could not be run (${short(`${r.error?.message || ''} ${r.stdout || ''} ${r.stderr || ''}`).slice(0, 200)})` };
    return JSON.parse(read(result));
  } finally { rmSync(test, { force: true }); rmSync(conf, { force: true }); rmSync(dir, { recursive: true, force: true }); }
}

function probeMain(product, main, targets, t) {
  // Main's copy has no libraries and may be read-only, so a second copy borrows the product's.
  const dir = mkdtempSync(join(tmpdir(), 'wf-repeat-main-'));
  try {
    const copy = join(dir, 'product'); cpSync(main, copy, { recursive: true, filter: (s) => !SKIP_DIRS.has(s.split(/[\\/]/).at(-1)) });
    symlinkSync(join(product, 'node_modules'), join(copy, 'node_modules'), 'junction');
    const files = targets.map((x) => x.file).filter((f) => existsSync(join(copy, f)));
    return probe(copy, filterTargets(copy, t, files));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function run(cmd, product, main) {
  product = resolve(product);
  let t; try { t = tools(product); } catch (e) { console.log(`note: the repeated-mistake checks need the product's libraries (${e.message.split('\n')[0]}).`); return 2; }
  const now = scan(product, t); const code = walk(join(product, 'src'), product).filter((f) => /\.ts$/.test(f) && !f.endsWith('.d.ts'));
  let fails; let probed; let ran;
  if (cmd === 'list') { ran = filterTargets(product, t, code); probed = probe(product, ran); fails = [...now, ...probed.hits]; }
  else {
    main = resolve(main); if (!existsSync(main)) { console.log(`note: main's product folder is missing (${main}), so nothing was compared.`); return 2; }
    const changed = code.filter((f) => !existsSync(join(main, f)) || read(join(main, f)) !== read(join(product, f)));
    ran = filterTargets(product, t, changed); probed = probe(product, ran);
    const old = probed.hits.length ? probeMain(product, main, ran.filter((x) => probed.hits.some((h) => h.file === x.file)), t).hits : [];
    fails = [...beyond(now, scan(main, t)), ...beyond(probed.hits, old)];
  }
  // One line per text filter, with every way of typing that it misses.
  const lines = new Map();
  for (const h of fails) { const k = h.name ? `${h.file} ${h.name}` : lines.size; if (lines.has(k)) lines.get(k).ways.push(h.way); else lines.set(k, { ...h, ways: [h.way] }); }
  for (const h of lines.values()) console.log(`repeat: ${h.file}:${h.line}: ${h.name ? `${h.name}() finds "${h.word}" in a sentence, but misses it with ${h.ways.join(', or with ')}. Clean the text with a normaliser that handles this before matching, and test it (mistakes M7 and M8)` : h.detail}. [${h.rule}]`);
  if (probed.note) console.log(`note: ${probed.note}.`);
  for (const s of probed.skipped || []) console.log(`note: not run by the text-filter check: ${s}.`);
  console.log(`repeated mistakes: ${lines.size} found; ${ran.reduce((n, x) => n + x.fns.length, 0)} function(s) with a text argument tried, ${probed.filters || 0} of them look for words.`);
  return fails.length ? 1 : 0;
}

const [cmd, product, main] = process.argv.slice(2);
if ((cmd === 'check' && product && main) || (cmd === 'list' && product)) {
  try { process.exitCode = run(cmd, product, main); } catch (e) { console.log(`note: the repeated-mistake checks stopped: ${e.message}`); process.exitCode = 2; }
} else { console.log('Usage: node repeat-checks.mjs check <product folder> <main product folder> | list <product folder>'); process.exitCode = 2; }
