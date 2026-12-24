import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { claimsLite } from '@/lib/claims-lite';
import { arabicWordMatches, checkAcademyContent, containsPhrase } from '@/modules/academy/content-checks';
import type { Block, CoursesFile, LessonContent } from '@/modules/academy/types';

const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
}

function writeJson(file: string, value: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function lessonFile(dir: string, locale: 'en' | 'ar'): string {
  return path.join(dir, 'lessons', 'plumbing', `fixture-water-awareness.${locale}.json`);
}

function editLesson(dir: string, locale: 'en' | 'ar', edit: (lesson: LessonContent) => void): void {
  const file = lessonFile(dir, locale);
  const lesson = readJson<LessonContent>(file);
  edit(lesson);
  writeJson(file, lesson);
}

function editCourses(dir: string, edit: (courses: CoursesFile) => void, syllabus = false): void {
  const file = path.join(dir, syllabus ? 'syllabus' : '', syllabus ? 'plumbing.json' : 'courses.json');
  if (syllabus && !fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.copyFileSync(path.join(dir, 'courses.json'), file);
  }
  const courses = readJson<CoursesFile>(file);
  edit(courses);
  writeJson(file, courses);
}

function addOutlineLesson(courses: CoursesFile, slug: string, levelNumber = 1): CoursesFile['categories'][number]['levels'][number]['modules'][number]['lessons'][number] {
  const source = courses.categories[0]!.levels[0]!.modules[0]!.lessons[0]!;
  const lesson = { ...source, slug, title: { en: 'Planning a rainwater garden', ar: 'تخطيط حديقة لمياه المطر' }, requires: [] };
  let level = courses.categories[0]!.levels.find((entry) => entry.level === levelNumber);
  if (!level) {
    level = {
      level: levelNumber as 1 | 2 | 3 | 4,
      modules: [{ ...courses.categories[0]!.levels[0]!.modules[0]!, slug: `fixture-module-${levelNumber}`, lessons: [] }],
    };
    courses.categories[0]!.levels.push(level);
  }
  level.modules[0]!.lessons.push(lesson);
  return lesson;
}

/** Lessons that a syllabus lists while neither language file exists, read straight from the files. */
function unwrittenSlugs(dir: string): string[] {
  const syllabus = path.join(dir, 'syllabus');
  return fs.readdirSync(syllabus).filter((name) => name.endsWith('.json')).flatMap((name) =>
    readJson<CoursesFile>(path.join(syllabus, name)).categories.flatMap((category) =>
      category.levels.flatMap((level) => level.modules.flatMap((module) => module.lessons.map((lesson) => lesson.slug)))
        .filter((slug) => !['en', 'ar'].some((locale) => fs.existsSync(path.join(dir, 'lessons', category.slug, `${slug}.${locale}.json`)))),
    ),
  ).sort();
}

function diagramBlock(content: LessonContent): Extract<Block, { type: 'diagram' }> {
  const block = content.blocks.find((item): item is Extract<Block, { type: 'diagram' }> => item.type === 'diagram');
  if (!block) throw new Error('Fixture diagram is missing.');
  return block;
}

describe('academy content checks', () => {
  it('checks every starter lesson and the starting outlines', () => {
    const result = checkAcademyContent(path.join(process.cwd(), 'content', 'academy'));
    expect(
      result.issues
        .filter((issue) => !/Exercise at risk level/.test(issue.reason))
        // Quiz balance warnings are allowed here and checked in quiz-balance.test.ts.
        .filter((issue) => !(issue.severity === 'warning' && /^Quiz balance:/.test(issue.reason)))
        .map((issue) => `${issue.file}: ${issue.reason}`),
    ).toEqual([]);
    expect(result.ok).toBe(true);
    // Counted from the content files, so it holds while lessons are missing and when every one is written.
    const missing = unwrittenSlugs(path.join(process.cwd(), 'content', 'academy'));
    expect([...result.notWrittenYet.slugs].sort()).toEqual(missing);
    expect(result.notWrittenYet.count).toBe(missing.length);
  });

  it('reports a syllabus lesson whose files are missing as not written yet', () => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-unwritten-content-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      editCourses(dir, (courses) => { addOutlineLesson(courses, 'fixture-unwritten-lesson'); }, true);
      expect(unwrittenSlugs(dir)).toEqual(['fixture-unwritten-lesson']);
      const result = checkAcademyContent(dir);
      expect(result.notWrittenYet).toEqual({ count: 1, slugs: ['fixture-unwritten-lesson'] });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('accepts the good fixture and allows ordinary counts', () => {
    const result = checkAcademyContent(fixtureRoot);
    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.notWrittenYet.count).toBe(0);
    expect(claimsLite('2 people')).toEqual([]);
    expect(claimsLite('3 steps')).toEqual([]);
  });

  it('allows a new category-listed syllabus field and rejects one absent from categories', () => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-new-field-content-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      writeJson(path.join(dir, 'categories.json'), [{ slug: 'plumbing' }, { slug: 'solar' }]);
      const source = readJson<CoursesFile>(path.join(dir, 'courses.json'));
      const template = source.categories[0]!.levels[0]!.modules[0]!.lessons[0]!;
      const levels = ([1, 2, 3, 4] as const).map((levelNumber) => ({
        level: levelNumber,
        modules: Array.from({ length: 3 }, (_, moduleIndex) => {
          const lessonCount = moduleIndex === 0 ? 4 : 3;
          return {
            slug: `fixture-solar-module-${levelNumber}-${moduleIndex}`,
            title: { en: `Solar module ${levelNumber} ${moduleIndex}`, ar: `وحدة شمسية ${levelNumber} ${moduleIndex}` },
            summary: { en: 'Observation-only solar learning.', ar: 'تعلم الملاحظة الآمنة للطاقة الشمسية.' },
            lessons: Array.from({ length: lessonCount }, (__, lessonIndex) => ({
              ...template,
              slug: `fixture-solar-${levelNumber}-${moduleIndex}-${lessonIndex}`,
              title: {
                en: `Solar ${['foundations', 'applications', 'analysis', 'stewardship'][levelNumber - 1]} ${['collection', 'conversion', 'storage'][moduleIndex]} ${['assessment', 'components', 'planning', 'records'][lessonIndex]}`,
                ar: `الطاقة الشمسية ${['للمبتدئين', 'للتطبيقات', 'للتحليل', 'للإشراف'][levelNumber - 1]} في ${['الجمع', 'التحويل', 'التخزين'][moduleIndex]}: ${['التقييم', 'المكونات', 'التخطيط', 'السجلات'][lessonIndex]}`,
              },
              requires: [],
            })),
          };
        }),
      }));
      writeJson(path.join(dir, 'syllabus', 'solar.json'), { version: 2, categories: [{ slug: 'solar', levels }] });
      const accepted = checkAcademyContent(dir, { field: 'solar' });
      expect(accepted.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
      expect(accepted.notWrittenYet.count).toBe(40);

      writeJson(path.join(dir, 'syllabus', 'unknown.json'), { version: 2, categories: [{ slug: 'unknown', levels }] });
      const rejected = checkAcademyContent(dir, { field: 'unknown' });
      expect(rejected.issues.some((issue) => /missing from content\/categories\.json/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('catches lesson and module slug clashes across fields even with a field filter', () => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-cross-field-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      const base = readJson<CoursesFile>(path.join(dir, 'courses.json'));
      const automotive = structuredClone(base.categories[0]!);
      automotive.slug = 'automotive';
      writeJson(path.join(dir, 'categories.json'), [{ slug: 'plumbing' }, { slug: 'automotive' }]);
      writeJson(path.join(dir, 'syllabus', 'automotive.json'), { version: 2, categories: [automotive] });
      const result = checkAcademyContent(dir, { field: 'plumbing' });
      const lessonIssue = result.issues.find((issue) => /Duplicate lesson slug/i.test(issue.reason));
      const moduleIssue = result.issues.find((issue) => /Duplicate module slug/i.test(issue.reason));
      expect(lessonIssue?.file).toContain('courses.json');
      expect(lessonIssue?.file).toContain('syllabus/automotive.json');
      expect(lessonIssue?.reason).toContain('courses.json');
      expect(lessonIssue?.reason).toContain('syllabus/automotive.json');
      expect(moduleIssue?.file).toContain('syllabus/automotive.json');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('matches Arabic danger verbs as whole words, including real violations', () => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-arabic-danger-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      writeJson(path.join(dir, 'dangerous-topics.json'), {
        version: 1,
        fields: {},
        modules: [{
          id: 'pesticides',
          titleWords: { en: ['pesticides'], ar: ['مبيدات'] },
          verbs: { en: ['spray'], ar: ['رش', 'فك', 'المس', 'ازل', 'طبق'] },
        }],
      });
      editCourses(dir, (courses) => {
        courses.categories[0]!.levels[0]!.modules[0]!.title.ar = 'التعامل مع مبيدات الآفات';
      });
      editLesson(dir, 'ar', (lesson) => {
        lesson.exercise.title = 'قراءة إرشادات الملصق';
        lesson.exercise.steps = [
          'اقرأ إرشادات الملصق ولاحظ المسافة بين المنازل.',
          'اشرح فكرة الطبقة وطريقة التطبيق دون تنفيذ.',
        ];
        lesson.exercise.doneWhen = 'تستطيع تلخيص إرشادات الملصق بوضوح.';
        lesson.exercise.safety = ['راجع إرشادات السلامة قبل أي نشاط.'];
      });
      const ordinary = checkAcademyContent(dir);
      expect(ordinary.issues.some((issue) => /dangerous field\/module exercise/i.test(issue.reason))).toBe(false);

      editLesson(dir, 'ar', (lesson) => { lesson.exercise.steps[0] = 'رش المبيد وفق إرشادات الملصق.'; });
      const violation = checkAcademyContent(dir);
      expect(violation.issues.some((issue) => /Hands-on verb "رش"/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('matches two-letter Arabic verbs only as whole words or listed prefixed forms', () => {
    // "فصل" (a breaker tripping, separating) and "وصل" (arrived) are not "صِل" (connect).
    expect(containsPhrase('التمييز بين فصل الحمل الزائد وفصل القصر المفاجئ', 'صِل')).toBe(false);
    expect(containsPhrase('وصل الفني إلى المنزل', 'صِل')).toBe(false);
    expect(containsPhrase('صِل السلك بالمقبس', 'صِل')).toBe(true);
    // "ورش" (workshops) is not "رش" (spray); "برش" is listed on purpose.
    expect(containsPhrase('زيارة ورش العمل', 'رش')).toBe(false);
    expect(containsPhrase('قم برش المبيد', 'برش')).toBe(true);
    expect(containsPhrase('قم بفك الغطاء', 'بفك')).toBe(true);
    expect(containsPhrase('لديه فكرة واضحة', 'فك')).toBe(false);
    // Longer stems still match with attached prefixes.
    expect(arabicWordMatches('وافصل', 'افصل')).toBe(true);
    expect(arabicWordMatches('بالمبيدات', 'مبيدات')).toBe(true);
    expect(arabicWordMatches('فصل', 'صل')).toBe(false);
  });

  it('refuses -ing hands-on titles in a dangerous field but not nouns such as "wiring"', () => {
    const danger = readJson<{ fields: Record<string, { verbs: { en: string[]; ar: string[] } }> }>(
      path.join(process.cwd(), 'content', 'academy', 'dangerous-topics.json'),
    );
    const verbs = [...danger.fields.electrical!.verbs.en, ...danger.fields.electrical!.verbs.ar];
    const hit = (text: string) => verbs.find((verb) => containsPhrase(text, verb));
    expect(hit('Installing a Sub-Panel')).toBe('installing');
    expect(hit('Replacing a Breaker Yourself')).toBe('replacing');
    expect(hit('Explain how hidden wiring errors create delayed fire hazards')).toBeUndefined();
    expect(hit('Understanding installed solar systems')).toBeUndefined();
    expect(hit('التمييز بين فصل الحمل الزائد وفصل القصر المفاجئ وفصل التسريب الأرضي')).toBeUndefined();
  });

  it('does not mark ordinary module titles dangerous through ambiguous words', () => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-danger-titles-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      fs.copyFileSync(
        path.join(process.cwd(), 'content', 'academy', 'dangerous-topics.json'),
        path.join(dir, 'dangerous-topics.json'),
      );
      for (const title of [
        { en: 'Files and surface preparation', ar: 'المبرد وتجهيز السطح' },
        { en: 'Stands and cutters', ar: 'حامل وقاطع' },
        { en: 'Hybrid seed care', ar: 'البذور الهجينة' },
        { en: 'Mains water supply', ar: 'تغذية المياه الرئيسية' },
        { en: 'Ride height and suspension', ar: 'ارتفاع الهيكل والتعليق' },
        { en: 'Internal combustion engines', ar: 'محركات الاحتراق الداخلي' },
        { en: 'Soil foundations', ar: 'أساسيات التربة' },
        { en: 'Vehicle electrical systems', ar: 'كهرباء السيارة' },
        { en: 'Engine overheating', ar: 'ارتفاع حرارة المحرك' },
      ]) {
        editCourses(dir, (courses) => { courses.categories[0]!.levels[0]!.modules[0]!.title = title; });
        expect(checkAcademyContent(dir).lessons[0]!.dangerous).toBe(false);
      }
      editCourses(dir, (courses) => {
        courses.categories[0]!.levels[0]!.modules[0]!.title = {
          en: 'Hybrid vehicle high-voltage systems',
          ar: 'أنظمة الجهد العالي في السيارات',
        };
      });
      expect(checkAcademyContent(dir).lessons[0]!.dangerous).toBe(true);
      for (const title of [
        { en: 'Ladders and working at height', ar: 'السلالم والعمل على ارتفاع' },
        { en: 'Consumer unit awareness', ar: 'التعرف على لوحة التوزيع' },
        { en: 'Combustion appliances and flues', ar: 'أجهزة الاحتراق والمداخن' },
      ]) {
        editCourses(dir, (courses) => { courses.categories[0]!.levels[0]!.modules[0]!.title = title; });
        expect(checkAcademyContent(dir).lessons[0]!.dangerous, title.en).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('names the syllabus file that holds a broken prerequisite', () => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-requires-source-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      editCourses(dir, (courses) => {
        courses.categories[0]!.levels[0]!.modules[0]!.lessons[0]!.requires = ['no-such-lesson'];
      }, true);
      const result = checkAcademyContent(dir, { field: 'plumbing' });
      const issue = result.issues.find((item) => /requires missing lesson "no-such-lesson"/.test(item.reason));
      expect(issue?.file).toBe('syllabus/plumbing.json');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  const cases: Array<{
    name: string;
    expected: RegExp;
    mutate: (dir: string) => void;
  }> = [
    {
      name: 'dropped existing slug',
      expected: /drops existing slug.*fixture-water-awareness/i,
      mutate: (dir) => editCourses(dir, (courses) => {
        const lessons = courses.categories[0]!.levels[0]!.modules[0]!.lessons;
        lessons[0] = { ...lessons[0]!, slug: 'fixture-replacement' };
      }, true),
    },
    {
      name: 'nearly duplicate title',
      expected: /nearly duplicate.*fixture-water-awareness.*rainwater-twin/i,
      mutate: (dir) => editCourses(dir, (courses) => {
        const twin = addOutlineLesson(courses, 'rainwater-twin');
        twin.title = { en: 'Mapping household water routes', ar: 'رسم مسارات المياه المنزلية' };
      }),
    },
    {
      name: 'requires cycle',
      expected: /prerequisite cycle/i,
      mutate: (dir) => editCourses(dir, (courses) => {
        addOutlineLesson(courses, 'rainwater-twin').requires = ['fixture-water-awareness'];
        courses.categories[0]!.levels[0]!.modules[0]!.lessons[0]!.requires = ['rainwater-twin'];
      }),
    },
    {
      name: 'requires higher level',
      expected: /requires higher-level lesson/i,
      mutate: (dir) => editCourses(dir, (courses) => {
        addOutlineLesson(courses, 'rainwater-later', 2);
        courses.categories[0]!.levels[0]!.modules[0]!.lessons[0]!.requires = ['rainwater-later'];
      }),
    },
    {
      name: 'hands-on level 4 dangerous field',
      expected: /hands-on verb.*level 4/i,
      mutate: (dir) => {
        const danger = readJson<{ fields: Record<string, { verbs: { en: string[]; ar: string[] } }> }>(path.join(dir, 'dangerous-topics.json'));
        danger.fields.plumbing = { verbs: { en: ['install'], ar: ['ركّب'] } };
        writeJson(path.join(dir, 'dangerous-topics.json'), danger);
        editCourses(dir, (courses) => {
          const lesson = addOutlineLesson(courses, 'advanced-fixture', 4);
          lesson.title.en = 'Install a treatment device';
        });
      },
    },
    {
      name: 'different bilingual structure',
      expected: /block counts differ/i,
      mutate: (dir) => editLesson(dir, 'ar', (lesson) => { lesson.blocks.pop(); }),
    },
    {
      name: 'different answer',
      expected: /answers differ/i,
      mutate: (dir) => editLesson(dir, 'ar', (lesson) => { lesson.quiz[0]!.answer = 2; }),
    },
    {
      name: 'English technical claim',
      expected: /unsupported numeric claim.*45 Nm/i,
      mutate: (dir) => editLesson(dir, 'en', (lesson) => { lesson.intro += ' The example says 45 Nm.'; }),
    },
    {
      name: 'Arabic technical claim',
      expected: /unsupported numeric claim.*٤٥ نيوتن متر/i,
      mutate: (dir) => editLesson(dir, 'ar', (lesson) => { lesson.intro += ' ورد في المثال ٤٥ نيوتن متر.'; }),
    },
    {
      name: 'hands-on gas exercise',
      expected: /dangerous field\/module exercise/i,
      mutate: (dir) => {
        const danger = readJson<{ modules: Array<unknown> }>(path.join(dir, 'dangerous-topics.json'));
        danger.modules.push({ id: 'gas', titleWords: { en: ['gas'], ar: ['غاز'] }, verbs: { en: ['open'], ar: ['افتح'] } });
        writeJson(path.join(dir, 'dangerous-topics.json'), danger);
        editCourses(dir, (courses) => { courses.categories[0]!.levels[0]!.modules[0]!.title.en = 'Gas appliance awareness'; });
        editLesson(dir, 'en', (lesson) => { lesson.exercise.steps[0] = 'Open the gas valve.'; });
      },
    },
    {
      name: 'objective mapped to missing block',
      expected: /maps to missing block 99/i,
      mutate: (dir) => editLesson(dir, 'en', (lesson) => { lesson.objectiveBlocks[0] = 99; }),
    },
    {
      name: 'dimension diagram in lesson',
      expected: /may not use dimension specs/i,
      mutate: (dir) => editLesson(dir, 'en', (lesson) => {
        diagramBlock(lesson).spec = {
          type: 'dimension',
          shape: 'rectangle',
          sides: [{ id: 'entry', label: 'Entry', value: 1, unit: 'bar', source: { kind: 'measurement', id: 'm1' } }],
        };
      }),
    },
    {
      name: 'dimension diagram nested in compare',
      expected: /may not use dimension specs/i,
      mutate: (dir) => editLesson(dir, 'en', (lesson) => {
        const original = diagramBlock(lesson).spec;
        if (original.type !== 'flow') throw new Error('Expected a flow fixture.');
        diagramBlock(lesson).spec = {
          type: 'compare',
          right: original,
          wrong: {
            type: 'dimension',
            shape: 'circle',
            sides: [{ id: 'width', label: 'Width', value: 1, unit: 'bar', source: { kind: 'fact', id: 'f1' } }],
          },
          reason: 'The documented route avoids an unsupported measurement.',
        };
      }),
    },
    {
      name: 'lesson file not in syllabus',
      expected: /not in the selected syllabus/i,
      mutate: (dir) => {
        const ghost = path.join(dir, 'lessons', 'plumbing', 'ghost-lesson.en.json');
        fs.copyFileSync(lessonFile(dir, 'en'), ghost);
      },
    },
  ];

  it.each(cases)('catches $name with a file and reason', ({ expected, mutate }) => {
    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-content-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      mutate(dir);
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(false);
      expect(result.issues.some((issue) => issue.file.length > 0 && expected.test(`${issue.file}: ${issue.reason}`))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
