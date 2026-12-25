import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getRegionPack, listRegionPackFiles } from '@/modules/regions/service';

const PRODUCT_ROOT = process.cwd();

const GUIDE_HEADINGS: Array<{ level: number; title: string }> = [
  { level: 1, title: 'Sanad: user guide' },
  { level: 2, title: 'Before you begin' },
  { level: 3, title: 'What Sanad does and what it does not do' },
  { level: 3, title: 'What you need' },
  { level: 2, title: 'Start and stop Sanad' },
  { level: 3, title: 'The first start' },
  { level: 3, title: 'Every day' },
  { level: 3, title: 'If it does not start' },
  { level: 2, title: 'Your account' },
  { level: 3, title: 'Create an account' },
  { level: 3, title: 'Language, country and Arabic font' },
  { level: 3, title: 'If you forgot your password' },
  { level: 2, title: 'Repair something' },
  { level: 3, title: 'Describe the problem or take a photo' },
  { level: 3, title: 'Confirm the product' },
  { level: 3, title: 'Find or add the manual' },
  { level: 3, title: 'Read the guide and start' },
  { level: 3, title: 'Work step by step' },
  { level: 3, title: 'Ask for help while you work' },
  { level: 3, title: 'Finish and save the record' },
  { level: 2, title: 'Build or water something' },
  { level: 3, title: 'Plan irrigation for a garden or field' },
  { level: 2, title: 'Learn' },
  { level: 3, title: 'Choose a field and a lesson' },
  { level: 3, title: 'Practical tasks and your skills' },
  { level: 2, title: 'Danger' },
  { level: 3, title: 'When Sanad stops you' },
  { level: 3, title: 'Emergency help' },
  { level: 2, title: 'Share with others' },
  { level: 3, title: 'Share a finished project' },
  { level: 3, title: 'Report something' },
  { level: 2, title: 'Plans and groups' },
  { level: 3, title: 'See your limits' },
  { level: 3, title: 'Invite people to a group' },
  { level: 2, title: 'Your data' },
  { level: 3, title: 'Make a backup' },
  { level: 3, title: 'Restore a backup' },
  { level: 3, title: 'Download or delete your data' },
  { level: 2, title: 'If you run Sanad for others' },
  { level: 3, title: 'Make somebody an administrator or reviewer' },
  { level: 3, title: 'Review posts and content' },
  { level: 3, title: 'AI cost' },
  { level: 2, title: 'Problems and answers' },
];

function listMarkdownFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out.sort();
}

function docFiles(): string[] {
  return [
    path.join(PRODUCT_ROOT, 'README.md'),
    ...listMarkdownFiles(path.join(PRODUCT_ROOT, 'docs')),
  ];
}

function headings(markdown: string): Array<{ level: number; title: string }> {
  return markdown
    .split(/\r?\n/)
    .map((line) => /^(#{1,6})\s+(.+?)\s*$/.exec(line))
    .filter((match): match is RegExpExecArray => match !== null)
    .map((match) => ({
      level: (match[1] ?? '').length,
      title: match[2] ?? '',
    }));
}

function boldNames(markdown: string): string[] {
  return [...markdown.matchAll(/\*\*([^*]+)\*\*/g)].map((match) => match[1] ?? '');
}

function readMessages(locale: 'en' | 'ar'): Map<string, string> {
  const texts = new Map<string, string>();
  const add = (value: unknown, key: string): void => {
    if (typeof value === 'string') {
      texts.set(key, value);
    } else if (typeof value === 'object' && value !== null) {
      for (const [name, entry] of Object.entries(value)) add(entry, `${key}.${name}`);
    }
  };
  const dir = path.join(PRODUCT_ROOT, 'messages', locale);
  for (const file of fs.readdirSync(dir)) {
    add(JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')), file);
  }
  return texts;
}

type SourceTexts = {
  namespaces: Set<string>;
  wholeGroups: Set<string>;
  keys: Set<string>;
  families: RegExp[];
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * For each source file: the message groups it opens and the keys it can ask for.
 * A file that opens no group itself gets its translator from another file.
 */
function readSourceTexts(): SourceTexts[] {
  const out: SourceTexts[] = [];
  const src = path.join(PRODUCT_ROOT, 'src');
  for (const entry of fs.readdirSync(src, { recursive: true, encoding: 'utf8' })) {
    if (!/\.tsx?$/.test(entry)) continue;
    const text = fs.readFileSync(path.join(src, entry), 'utf8');
    const namespaces = new Set(
      [
        ...text.matchAll(
          /(?:use|get)Translations\(\s*(?:\{[^}]*?namespace:\s*)?['"]([\w.-]+)['"]/g,
        ),
      ].map((match) => match[1] ?? ''),
    );
    // A one-word key such as 'title' is also an ordinary word: it counts only
    // inside a call like t('title'). Longer keys may also stand in a list.
    const keys = new Set([
      ...[...text.matchAll(/\b\w+(?:\.(?:rich|raw|markup|has))?\(\s*['"]([\w-]+)['"]/g)].map(
        (match) => match[1] ?? '',
      ),
      ...[...text.matchAll(/['"]([\w-]+(?:\.[\w-]+)+)['"]/g)].map((match) => match[1] ?? ''),
    ]);
    // `status.${x}` stands for every key of the family "status".
    const families = [...text.matchAll(/`([\w-]+\.(?:[\w.-]|\$\{[^{}`]*\})*)`/g)]
      .map((match) => match[1] ?? '')
      .filter((template) => template.includes('${'))
      .map(
        (template) =>
          new RegExp(`^${template.split(/\$\{[^{}]*\}/).map(escapeRegExp).join('[\\w-]+')}$`),
      );
    // tLevels(variable) on a small group such as 'academy.levels' reads all of it.
    const wholeGroups = new Set(
      [
        ...text.matchAll(/const (\w+) = (?:await )?(?:use|get)Translations\('([\w-]+\.[\w.-]+)'\)/g),
      ]
        .filter((match) => new RegExp(`\\b${match[1]}\\(\\s*[A-Za-z]`).test(text))
        .map((match) => match[2] ?? ''),
    );
    out.push({ namespaces, wholeGroups, keys, families });
  }
  return out;
}

/** True when some source file opens the group of this key and asks for the key. */
function isKeyUsed(sources: readonly SourceTexts[], messageKey: string): boolean {
  const parts = messageKey.replace('.json', '').split('.');
  return sources.some((source) =>
    parts.slice(1).some((_part, index) => {
      const group = parts.slice(0, index + 1).join('.');
      const key = parts.slice(index + 1).join('.');
      if (source.wholeGroups.has(group) && !key.includes('.')) return true;
      const translatorPassedIn = source.namespaces.size === 0 && key.includes('.');
      if (!source.namespaces.has(group) && !translatorPassedIn) return false;
      return source.keys.has(key) || source.families.some((family) => family.test(key));
    }),
  );
}

function codeSpans(markdown: string): string[] {
  const spans: string[] = [];
  for (const match of markdown.matchAll(/`([^`\n]+)`/g)) {
    if (match[1]) spans.push(match[1]);
  }
  return spans;
}

describe('documentation', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    vi.restoreAllMocks();
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
  });

  it('has the required documentation files and both guides', () => {
    for (const relative of [
      'README.md',
      'docs/ARCHITECTURE.md',
      'docs/GOING-ONLINE.md',
      'docs/GUIDE.en.md',
      'docs/GUIDE.ar.md',
    ]) {
      expect(fs.existsSync(path.join(PRODUCT_ROOT, relative)), relative).toBe(true);
    }
  });

  it('keeps the same guide headings in English and Arabic in the brief order', () => {
    const en = fs.readFileSync(path.join(PRODUCT_ROOT, 'docs/GUIDE.en.md'), 'utf8');
    const ar = fs.readFileSync(path.join(PRODUCT_ROOT, 'docs/GUIDE.ar.md'), 'utf8');
    expect(headings(en)).toEqual(GUIDE_HEADINGS);
    const arabicHeadings = headings(ar);
    expect(arabicHeadings.map((item) => item.level)).toEqual(
      GUIDE_HEADINGS.map((item) => item.level),
    );
    expect(arabicHeadings).toHaveLength(GUIDE_HEADINGS.length);
    for (const heading of arabicHeadings) {
      expect(heading.title).toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('names every screen, button and field in the guides exactly as the app shows it', () => {
    const enMessages = readMessages('en');
    const arMessages = readMessages('ar');
    const en = boldNames(fs.readFileSync(path.join(PRODUCT_ROOT, 'docs/GUIDE.en.md'), 'utf8'));
    const ar = boldNames(fs.readFileSync(path.join(PRODUCT_ROOT, 'docs/GUIDE.ar.md'), 'utf8'));
    expect(en.length).toBeGreaterThan(200);

    const enTexts = new Set(enMessages.values());
    const arTexts = new Set(arMessages.values());
    expect(en.filter((name) => !enTexts.has(name))).toEqual([]);
    expect(ar.filter((name) => !arTexts.has(name))).toEqual([]);

    // A text in the message files that no screen asks for is not on any screen.
    const sources = readSourceTexts();
    const onNoScreen = (guideNames: string[], messages: Map<string, string>): string[] =>
      [...new Set(guideNames)].filter(
        (name) =>
          ![...messages].some(([key, text]) => text === name && isKeyUsed(sources, key)),
      );
    expect(onNoScreen(en, enMessages)).toEqual([]);
    expect(onNoScreen(ar, arMessages)).toEqual([]);

    // Each English name has its own Arabic name somewhere in the Arabic guide.
    const arNames = new Set(ar);
    const withoutPartner = [...new Set(en)].filter(
      (name) =>
        ![...enMessages].some(
          ([key, text]) => text === name && arNames.has(arMessages.get(key) ?? ''),
        ),
    );
    expect(withoutPartner).toEqual([]);
  });

  it('tells texts that a screen shows from texts that nothing reads', () => {
    const sources = readSourceTexts();
    for (const used of [
      'documents.json.search.button',
      'farm.json.editAnswers',
      // Built from parts: t(`new.kinds.${value}.label`)
      'projects.json.new.kinds.grow.label',
      // The translator comes from the page: t('usage.byModel')
      'admin.json.usage.byModel',
      // The whole small group is read: tLevels(level)
      'academy.json.levels.4',
    ]) {
      expect(isKeyUsed(sources, used), used).toBe(true);
    }
    // The guides once named these two although no screen showed them.
    for (const unused of ['documents.json.search.title', 'farm.json.recalculate']) {
      expect(isKeyUsed(sources, unused), unused).toBe(false);
    }
  });

  it('gives the same commands and settings in both guides', () => {
    const commands = (file: string): string[] =>
      [...fs.readFileSync(path.join(PRODUCT_ROOT, file), 'utf8').matchAll(/```text\n([\s\S]*?)```/g)]
        .map((match) => (match[1] ?? '').trim());
    const en = commands('docs/GUIDE.en.md');
    expect(en).toContain('npm run backup');
    expect(en).toContain('npm run restore -- <folder>');
    expect(commands('docs/GUIDE.ar.md')).toEqual(en);
  });

  it('resolves every local Markdown link', () => {
    const missing: string[] = [];
    for (const file of docFiles()) {
      const text = fs.readFileSync(file, 'utf8');
      for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const rawTarget = match[1] ?? '';
        if (/^(https?:|mailto:|#)/i.test(rawTarget)) continue;
        const target = rawTarget.split('#')[0] ?? '';
        if (target.length === 0) continue;
        const resolved = path.resolve(path.dirname(file), target);
        if (!fs.existsSync(resolved)) {
          missing.push(`${path.relative(PRODUCT_ROOT, file)} -> ${rawTarget}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('names only files and folders that exist, and real settings and commands', () => {
    const example = fs.readFileSync(path.join(PRODUCT_ROOT, '.env.example'), 'utf8');
    const settingKeys = new Set(
      example
        .split(/\r?\n/)
        .map((line) => /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line)?.[1])
        .filter((key): key is string => key !== undefined),
    );
    const packageJson = JSON.parse(
      fs.readFileSync(path.join(PRODUCT_ROOT, 'package.json'), 'utf8'),
    ) as { scripts?: Record<string, string> };
    const scripts = packageJson.scripts ?? {};

    const problems: string[] = [];
    for (const file of docFiles()) {
      const text = fs.readFileSync(file, 'utf8');
      for (const span of codeSpans(text)) {
        const trimmed = span.trim();
        const pathMatch = /^(?:\.\/)?((?:src|scripts|docs|db|content|messages|tests|public)\/[^\s]+)$/.exec(
          trimmed,
        );
        if (pathMatch?.[1]) {
          const candidate = pathMatch[1].replace(/[.,;:)]+$/, '');
          if (!/[<>*{[\]|]/.test(candidate)) {
            const full = path.join(PRODUCT_ROOT, candidate);
            if (!fs.existsSync(full)) {
              problems.push(`${path.relative(PRODUCT_ROOT, file)}: file not found "${candidate}"`);
            }
          }
        }
        const settingMatch = /^([A-Z][A-Z0-9]*_[A-Z0-9_]+)(?:=.*)?$/.exec(trimmed);
        if (settingMatch?.[1] && !settingKeys.has(settingMatch[1])) {
          problems.push(`${path.relative(PRODUCT_ROOT, file)}: unknown setting "${settingMatch[1]}"`);
        }
        for (const command of trimmed.matchAll(/npm run ([a-z0-9-]+)/g)) {
          if (command[1] && !(command[1] in scripts)) {
            problems.push(`${path.relative(PRODUCT_ROOT, file)}: unknown script "${command[1]}"`);
          }
        }
        for (const command of trimmed.matchAll(/npx tsx (scripts\/[A-Za-z0-9/_-]+\.ts)/g)) {
          if (command[1] && !fs.existsSync(path.join(PRODUCT_ROOT, command[1]))) {
            problems.push(`${path.relative(PRODUCT_ROOT, file)}: missing script "${command[1]}"`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('describes the country steps accurately with a made-up country', async () => {
    const architecture = fs.readFileSync(
      path.join(PRODUCT_ROOT, 'docs/ARCHITECTURE.md'),
      'utf8',
    );
    expect(architecture).toContain('content/regions/countries.json');
    expect(architecture).toContain('content/regions/packs/');

    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-country-'));
    tempDirs.push(tempRoot);
    const packsDir = path.join(tempRoot, 'content', 'regions', 'packs');
    fs.mkdirSync(packsDir, { recursive: true });
    const generic = JSON.parse(
      fs.readFileSync(
        path.join(PRODUCT_ROOT, 'content', 'regions', 'packs', 'generic.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
    fs.writeFileSync(
      path.join(packsDir, 'generic.json'),
      `${JSON.stringify(generic, null, 2)}\n`,
      'utf8',
    );
    const madeUp = {
      ...generic,
      country: 'QQ',
      name: { en: 'Qland', ar: 'كيلاند' },
      currency: 'USD',
      languages: ['en', 'ar'],
    };
    fs.writeFileSync(path.join(packsDir, 'qq.json'), `${JSON.stringify(madeUp, null, 2)}\n`, 'utf8');

    vi.spyOn(process, 'cwd').mockReturnValue(tempRoot);
    expect(listRegionPackFiles()).toEqual(['generic.json', 'qq.json']);
    const pack = getRegionPack('QQ');
    expect(pack.known).toBe(true);
    expect(pack.code).toBe('QQ');
    expect(pack.name.en).toBe('Qland');
    expect(pack.name.ar).toBe('كيلاند');
    expect(pack.currency).toBe('USD');

    const unknown = getRegionPack('ZZ');
    expect(unknown.known).toBe(false);
    expect(unknown.notice).not.toBeNull();
  });
});
