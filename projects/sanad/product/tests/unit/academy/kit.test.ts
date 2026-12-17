import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import { diagramSpecSchema } from '@/lib/diagram-spec';
import { claimsLite } from '@/lib/claims-lite';
import {
  checkAcademyContent,
  countLessonWords,
  sentenceCount,
  type AcademyCheckResult,
} from '@/modules/academy/content-checks';
import { diagramList } from '@/modules/academy/diagram-list';
import { loadAcademyContent } from '@/modules/academy/loader';
import { reviewSample } from '@/modules/academy/sample';
import { getLesson, updateLessonProgress } from '@/modules/academy/service';
import type { CoursesFile, LessonContent } from '@/modules/academy/types';

const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');

function temporaryFixture(name: string): string {
  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', name));
  fs.cpSync(fixtureRoot, dir, { recursive: true });
  return dir;
}

function lessonFiles(dir: string): string[] {
  return ['en', 'ar'].map((locale) => path.join(dir, 'lessons', 'plumbing', `fixture-water-awareness.${locale}.json`));
}

function makeSyllabus(dir: string, dropStarter = false): string {
  const outline = JSON.parse(fs.readFileSync(path.join(dir, 'courses.json'), 'utf8')) as CoursesFile;
  outline.version = 2;
  const source = outline.categories[0]!.levels[0]!.modules[0]!.lessons[0]!;
  if (dropStarter) outline.categories[0]!.levels[0]!.modules[0]!.lessons = [];
  outline.categories[0]!.levels[0]!.modules[0]!.lessons.push({
    ...source,
    slug: 'fixture-second-lesson',
    title: { en: 'Reading outdoor drainage', ar: 'قراءة الصرف الخارجي' },
    requires: dropStarter ? [] : [source.slug],
  });
  const file = path.join(dir, 'syllabus', 'plumbing.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(outline));
  return file;
}

describe('lesson kit primitives', () => {
  it('supports all six diagram types and enforces their final contract', () => {
    const flow = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: 'A', kind: 'source' },
        { id: 'b', label: 'B', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
      notes: { a: 'First' },
    };
    const assembly = {
      type: 'assembly',
      axis: 'vertical',
      parts: [
        { id: 'a', label: 'A', shape: 'cylinder' },
        { id: 'b', label: 'B', shape: 'seal', note: 'Second' },
      ],
    };
    const specs = [
      flow,
      assembly,
      {
        type: 'section',
        direction: 'top_to_bottom',
        layers: [
          { id: 'a', label: 'A', thickness: 'thin' },
          { id: 'b', label: 'B', thickness: 'thick' },
        ],
      },
      {
        type: 'dimension',
        shape: 'rectangle',
        sides: [{ id: 'a', label: 'A', value: 1, unit: 'bar', source: { kind: 'measurement', id: 'm1' } }],
      },
      {
        type: 'compare',
        right: { ...flow, nodes: flow.nodes.map((node) => ({ ...node, id: `right-${node.id}` })), edges: [{ from: 'right-a', to: 'right-b', kind: 'water' }], notes: { 'right-a': 'Correct' } },
        wrong: { ...assembly, parts: assembly.parts.map((part) => ({ ...part, id: `wrong-${part.id}` })) },
        reason: 'The right order keeps the seal seated.',
      },
      {
        type: 'sequence',
        boxes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }],
        notes: { a: 'First' },
      },
    ];
    for (const spec of specs) expect(diagramSpecSchema.safeParse(spec).success).toBe(true);
    expect(diagramSpecSchema.safeParse({ ...flow, nodes: [{ ...flow.nodes[0]!, label: 'A'.repeat(41) }, flow.nodes[1]] }).success).toBe(false);
    expect(diagramSpecSchema.safeParse({ ...assembly, parts: Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, label: 'Part', shape: 'box' })) }).success).toBe(false);
    expect(diagramSpecSchema.safeParse({ ...flow, edges: [{ from: 'a', to: 'missing', kind: 'water' }] }).success).toBe(false);
    expect(diagramSpecSchema.safeParse({ ...flow, notes: { missing: 'Unknown' } }).success).toBe(false);
    expect(diagramSpecSchema.safeParse({ ...flow, nodes: [flow.nodes[0], flow.nodes[0]] }).success).toBe(false);
    expect(diagramSpecSchema.safeParse({
      type: 'sequence',
      boxes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
    }).success).toBe(false);
    expect(diagramSpecSchema.safeParse({
      type: 'sequence',
      boxes: Array.from({ length: 7 }, (_, index) => ({ id: `b${index}`, label: `Box ${index}` })),
    }).success).toBe(false);
  });

  it('finds technical claims in Latin and Arabic-Indic digits, not ordinary counts', () => {
    expect(claimsLite('Tighten to 45 Nm')).toEqual(['45 Nm']);
    expect(claimsLite('المثال ٤٥ نيوتن متر')).toEqual(['٤٥ نيوتن متر']);
    expect(claimsLite('Read 12.5 bar or ٢٫٥ بار')).toHaveLength(2);
    expect(claimsLite('2 people and 3 steps')).toEqual([]);
  });

  it('finds spelled-out units and Arabic endings without single-letter false hits', () => {
    const examples = [
      '230 volts',
      '13 amps',
      '2 amperes',
      '1500 watts',
      '3 kilowatts',
      '100 ohms',
      '2 bars',
      '20 degrees Celsius',
      '18 degrees',
      '45 newton metres',
      '5 litres',
      '4 milliliters',
      '٢٢٠ فولتاً',
      '٣ درجات',
      '٥ لترات',
    ];
    for (const example of examples) expect(claimsLite(example)).toHaveLength(1);
    expect(claimsLite('Take 2 a day')).toEqual([]);
    expect(claimsLite('Inspect 3 V-belts')).toEqual([]);
    expect(claimsLite('A 12 v supply')).toEqual([]);
    expect(claimsLite('Use 5 ml/L')).toEqual(['5 ml/L']);
    expect(claimsLite('2 people and 3 steps')).toEqual([]);
  });

  it('finds attached, hyphenated, capacity, speed and Arabic unit forms', () => {
    const hits: Array<[string, string]> = [
      ['a 12v battery', '12v'],
      ['a 60w bulb', '60w'],
      ['a 12-volt battery', '12-volt'],
      ['a 13-amp fuse', '13-amp'],
      ['a 5-litre can', '5-litre'],
      ['a 200 Ah battery', '200 Ah'],
      ['2000 mAh', '2000 mAh'],
      ['5 kWh per day', '5 kWh'],
      ['an 11 kV line', '11 kV'],
      ['100 kpa', '100 kpa'],
      ['set to 20° C', '20° C'],
      ['120 km/h', '120 km/h'],
      ['50 mph', '50 mph'],
      ['10 gallons', '10 gallons'],
      ['1,500,000 W', '1,500,000 W'],
      ['٢٠°م', '٢٠°م'],
      ['٣٠٠٠ دورة في الدقيقة', '٣٠٠٠ دورة في الدقيقة'],
      ['٣٠٠٠ لفة/دقيقة', '٣٠٠٠ لفة/دقيقة'],
      ['٥ مل من المحلول', '٥ مل'],
      ['٤٥ نيوتن·متر', '٤٥ نيوتن·متر'],
      ['٢٠ درجة مئوية', '٢٠ درجة مئوية'],
      ['torque to 45 ft-lb', '45 ft-lb'],
      ['30 lb-ft', '30 lb-ft'],
      ['20 in·lbs', '20 in·lbs'],
      ['a 20 mbar supply', '20 mbar'],
      ['50 Pa', '50 Pa'],
      ['500 mV', '500 mV'],
      ['a 12VDC pump', '12VDC'],
      ['230 Vac', '230 Vac'],
      ['5 mg/L chlorine', '5 mg/L'],
      ['2 g per litre', '2 g per litre'],
      ['50 kg/ha', '50 kg/ha'],
      ['5 quarts of oil', '5 quarts'],
      ['20 ºC', '20 ºC'],
      ['٢٠ ملي بار', '٢٠ ملي بار'],
      ['٥ ملغ/لتر', '٥ ملغ/لتر'],
      ['٢ غرام لكل لتر', '٢ غرام لكل لتر'],
    ];
    for (const [text, hit] of hits) expect(claimsLite(text), text).toEqual([hit]);
    for (const text of ['4 wheels', '2 weeks', '3 vents', '٥ ملاعق', 'step 3a', '2 mm gap', '2 in a row', '٣ مغامرات']) {
      expect(claimsLite(text), text).toEqual([]);
    }
  });

  it('lists diagram labels and notes, with compare sides and reason kept apart', () => {
    const right = {
      type: 'sequence' as const,
      boxes: [{ id: 'r1', label: 'Close valve' }, { id: 'r2', label: 'Open tap' }, { id: 'r3', label: 'Wait' }],
    };
    const wrong = {
      type: 'sequence' as const,
      boxes: [{ id: 'w1', label: 'Open tap' }, { id: 'w2', label: 'Close valve' }, { id: 'w3', label: 'Wait' }],
      notes: { w1: 'Water still flows' },
    };
    const list = diagramList({ type: 'compare', right, wrong, reason: 'Isolate first.', notes: { r1: 'Main valve' } });
    expect(list.sections.map((section) => section.side)).toEqual(['right', 'wrong']);
    expect(list.sections[0]!.items[0]).toEqual({ id: 'r1', label: 'Close valve', note: 'Main valve' });
    expect(list.sections[1]!.items[0]).toEqual({ id: 'w1', label: 'Open tap', note: 'Water still flows' });
    expect(list.reason).toBe('Isolate first.');

    const assembly = diagramList({
      type: 'assembly',
      axis: 'vertical',
      parts: [{ id: 'a', label: 'Washer', shape: 'ring', note: 'Flat side down' }, { id: 'b', label: 'Nut', shape: 'bolt' }],
    });
    expect(assembly.sections).toEqual([{ items: [{ id: 'a', label: 'Washer', note: 'Flat side down' }, { id: 'b', label: 'Nut' }] }]);
    expect(assembly.reason).toBeUndefined();
  });

  it('counts only reader-visible lesson words and real sentence ends', () => {
    const lesson = JSON.parse(fs.readFileSync(lessonFiles(fixtureRoot)[0]!, 'utf8')) as LessonContent;
    const before = countLessonWords(lesson);
    const diagram = lesson.blocks.find((block) => block.type === 'diagram');
    if (!diagram || diagram.type !== 'diagram' || diagram.spec.type !== 'flow') throw new Error('Fixture flow diagram is missing.');
    // Ids, edge ends and kinds are structure: changing them changes no word count.
    const rename = (id: string) => `${id} with several extra structural words`;
    diagram.spec.nodes = diagram.spec.nodes.map((node) => ({ ...node, id: rename(node.id), kind: 'part' }));
    diagram.spec.edges = diagram.spec.edges.map((edge) => ({ ...edge, from: rename(edge.from), to: rename(edge.to) }));
    diagram.spec.notes = Object.fromEntries(Object.entries(diagram.spec.notes ?? {}).map(([id, note]) => [rename(id), note]));
    expect(countLessonWords(lesson)).toBe(before);
    // The quiz is not part of the body.
    lesson.quiz = [];
    expect(countLessonWords(lesson)).toBe(before);
    // Visible text does count.
    lesson.intro += ' Four more visible words.';
    expect(countLessonWords(lesson)).toBe(before + 4);
    expect(sentenceCount('Check the label, e.g. the model code. Then copy it. ثم احفظه.')).toBe(3);
    expect(sentenceCount('Use 2.5 times the reading. Stop.')).toBe(2);
  });

  it('produces the same review sample twice, including two Arabic lessons', () => {
    const lessons = Array.from({ length: 14 }, (_, index) => ({
      field: index % 3 === 0 ? 'electrical' : 'plumbing',
      slug: `lesson-${String(index).padStart(2, '0')}`,
      level: 1,
      moduleSlug: 'module',
      moduleTitle: { en: 'Safety foundations', ar: 'أساسيات السلامة' },
      dangerous: index % 3 === 0,
      hasWarning: false,
    }));
    const result: AcademyCheckResult = {
      ok: true,
      issues: [],
      lessons,
      notWrittenYet: { count: 0, slugs: [] },
    };
    const first = reviewSample(result);
    const second = reviewSample(result);
    expect(first).toEqual(second);
    expect(first.filter((item) => item.locale === 'ar')).toHaveLength(2);
    expect(first.some((item) => item.reason === 'dangerous')).toBe(true);
    expect(first.some((item) => item.reason === 'routine')).toBe(true);
  });

  it('still picks two Arabic lessons when the English sample already holds every lesson', () => {
    const lessons = ['elec-a', 'elec-b'].map((slug) => ({
      field: 'electrical',
      slug,
      level: 1,
      moduleSlug: 'module',
      moduleTitle: { en: 'Safety', ar: 'السلامة' },
      dangerous: true,
      hasWarning: true,
    }));
    const sample = reviewSample({ ok: true, issues: [], lessons, notWrittenYet: { count: 0, slugs: [] } });
    expect(sample.filter((item) => item.locale === 'en')).toHaveLength(2);
    expect(sample.filter((item) => item.locale === 'ar').map((item) => item.slug).sort()).toEqual(['elec-a', 'elec-b']);
  });

  it('also gives stable samples for the checked good fixture', () => {
    const result = checkAcademyContent(fixtureRoot);
    expect(reviewSample(result)).toEqual(reviewSample(result));
  });
});

describe('syllabus-aware academy loader', () => {
  it('loads syllabus lessons and keeps row counts and progress stable on a second load', async () => {
    const db = await createTestDb();
    const dir = temporaryFixture('academy-load-');
    try {
      const syllabus = makeSyllabus(dir);
      const options = { coursesFile: path.join(dir, 'courses.json'), syllabusFiles: [syllabus], lessonFiles: lessonFiles(dir) };
      await loadAcademyContent(db, options);
      expect(await getLesson('fixture-second-lesson', 'en', undefined, db)).toMatchObject({ hasContent: false });

      const userId = crypto.randomUUID();
      await db.insert(schema.user).values({ id: userId, name: 'Learner', email: `${userId}@example.com` });
      await db.insert(schema.userProfiles).values({ userId, adultConfirmedAt: new Date(), onboardedAt: new Date() });
      const before = await getLesson('fixture-water-awareness', 'en', userId, db);
      expect(before?.version).toBe(2);
      await updateLessonProgress(userId, before!.id, { blockIndex: 0 }, db);

      await loadAcademyContent(db, options);
      const rows = await db.select().from(schema.lessonContents).where(eq(schema.lessonContents.lessonId, before!.id));
      expect(rows).toHaveLength(2);
      expect((await getLesson('fixture-water-awareness', 'en', userId, db))?.progress.reachedBlocks).toEqual([0]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('stops with missing slugs when a syllabus drops a starter lesson', async () => {
    const db = await createTestDb();
    const dir = temporaryFixture('academy-drop-');
    try {
      const syllabus = makeSyllabus(dir, true);
      await expect(loadAcademyContent(db, {
        coursesFile: path.join(dir, 'courses.json'),
        syllabusFiles: [syllabus],
        lessonFiles: [],
      })).rejects.toThrow(/drops existing lesson slug.*fixture-water-awareness/i);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('adds a syllabus-only field listed in categories and rejects an unknown field', async () => {
    const db = await createTestDb();
    const dir = temporaryFixture('academy-new-field-');
    try {
      fs.writeFileSync(path.join(dir, 'categories.json'), JSON.stringify([{ slug: 'plumbing' }, { slug: 'solar' }]));
      const source = JSON.parse(fs.readFileSync(path.join(dir, 'courses.json'), 'utf8')) as CoursesFile;
      const lesson = source.categories[0]!.levels[0]!.modules[0]!.lessons[0]!;
      const syllabus: CoursesFile = {
        version: 2,
        categories: [{
          slug: 'solar',
          levels: [{
            level: 1,
            modules: [{
              slug: 'fixture-solar-module',
              title: { en: 'Solar awareness', ar: 'فهم الطاقة الشمسية' },
              summary: { en: 'Observe solar equipment safely.', ar: 'ملاحظة معدات الطاقة الشمسية بأمان.' },
              lessons: [{ ...lesson, slug: 'fixture-solar-awareness', title: { en: 'Solar equipment awareness', ar: 'التعرف على معدات الطاقة الشمسية' }, requires: [] }],
            }],
          }],
        }],
      };
      const file = path.join(dir, 'syllabus', 'solar.json');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(syllabus));
      await loadAcademyContent(db, { coursesFile: path.join(dir, 'courses.json'), syllabusFiles: [file], lessonFiles: [] });
      expect(await getLesson('fixture-solar-awareness', 'en', undefined, db)).toMatchObject({ hasContent: false });

      const unknown = { ...syllabus, categories: [{ ...syllabus.categories[0]!, slug: 'unknown-field' }] };
      const unknownFile = path.join(dir, 'syllabus', 'unknown-field.json');
      fs.writeFileSync(unknownFile, JSON.stringify(unknown));
      await expect(loadAcademyContent(db, { coursesFile: path.join(dir, 'courses.json'), syllabusFiles: [unknownFile], lessonFiles: [] })).rejects.toThrow(/missing from.*categories\.json/i);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('stops with the file name when a lesson is in another field folder', async () => {
    const db = await createTestDb();
    const dir = temporaryFixture('academy-folder-');
    try {
      const wrong = path.join(dir, 'lessons', 'automotive', 'fixture-water-awareness.en.json');
      fs.mkdirSync(path.dirname(wrong), { recursive: true });
      fs.copyFileSync(lessonFiles(dir)[0]!, wrong);
      await expect(loadAcademyContent(db, {
        coursesFile: path.join(dir, 'courses.json'),
        syllabusFiles: [],
        lessonFiles: [wrong],
      })).rejects.toThrow(new RegExp(`${wrong.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*must sit inside a "plumbing" folder`, 'i'));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('lesson picture slots and media checks', () => {
  function editFixtureLesson(
    dir: string,
    locale: 'en' | 'ar',
    edit: (lesson: LessonContent) => void,
  ): void {
    const file = lessonFiles(dir)[locale === 'en' ? 0 : 1]!;
    const lesson = JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
    edit(lesson);
    fs.writeFileSync(file, `${JSON.stringify(lesson, null, 2)}\n`);
  }

  function orderBlock(lesson: LessonContent) {
    const block = lesson.blocks.find(
      (item): item is Extract<LessonContent['blocks'][number], { type: 'order' }> =>
        item.type === 'order',
    );
    if (!block) throw new Error('Fixture order block is missing.');
    return block;
  }

  function extraImageBlock() {
    return {
      type: 'image' as const,
      heading: 'Extra picture',
      picture: {
        brief: 'A simple view of a pipe joint with two hands working.',
        alt: 'Pipe joint with hands.',
      },
      caption: '',
    };
  }

  it('rejects uploadId and credit in lesson files but allows them with credit when allowUploads is set', () => {
    const dir = temporaryFixture('academy-media-upload-');
    try {
      editFixtureLesson(dir, 'ar', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
      });
      const creditOnly = checkAcademyContent(dir);
      expect(creditOnly.ok).toBe(false);
      expect(creditOnly.issues.some((issue) => /credit/i.test(issue.reason))).toBe(true);

      editFixtureLesson(dir, 'en', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.uploadId = '00000000-0000-4000-8000-000000000001';
      });
      const uploadWithoutCredit = checkAcademyContent(dir);
      expect(uploadWithoutCredit.ok).toBe(false);
      expect(uploadWithoutCredit.issues.some((issue) => /uploadId/i.test(issue.reason))).toBe(true);

      const allowedWithoutCredit = checkAcademyContent(dir, { allowUploads: true });
      expect(allowedWithoutCredit.ok).toBe(false);
      expect(allowedWithoutCredit.issues.some((issue) => /must include credit/i.test(issue.reason))).toBe(true);

      editFixtureLesson(dir, 'en', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
      });
      const allowed = checkAcademyContent(dir, { allowUploads: true });
      expect(allowed.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
      expect(allowed.ok).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('requires 2 to 6 pictures in all, rejecting one or seven', () => {
    const dirOne = temporaryFixture('academy-media-one-');
    try {
      for (const locale of ['en', 'ar'] as const) {
        editFixtureLesson(dirOne, locale, (lesson) => {
          const block = orderBlock(lesson);
          block.pictures = block.pictures!.slice(0, 1);
        });
      }
      const result = checkAcademyContent(dirOne);
      expect(result.ok).toBe(false);
      expect(result.issues.some((issue) => /2-6 pictures.*found 1/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dirOne, { recursive: true, force: true });
    }

    const dirSeven = temporaryFixture('academy-media-seven-');
    try {
      for (const locale of ['en', 'ar'] as const) {
        editFixtureLesson(dirSeven, locale, (lesson) => {
          for (let index = 0; index < 5; index += 1) {
            lesson.blocks.push(extraImageBlock());
          }
        });
      }
      const result = checkAcademyContent(dirSeven);
      expect(result.ok).toBe(false);
      expect(result.issues.some((issue) => /2-6 pictures.*found 7/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dirSeven, { recursive: true, force: true });
    }
  });

  it('rejects missing steps, duplicate steps and different English/Arabic picture places', () => {
    const dirMissing = temporaryFixture('academy-media-step-');
    try {
      for (const locale of ['en', 'ar'] as const) {
        editFixtureLesson(dirMissing, locale, (lesson) => {
          orderBlock(lesson).pictures![0]!.step = 99;
        });
      }
      const missing = checkAcademyContent(dirMissing);
      expect(missing.ok).toBe(false);
      expect(missing.issues.some((issue) => /points to a missing item/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dirMissing, { recursive: true, force: true });
    }

    const dirDuplicate = temporaryFixture('academy-media-duplicate-');
    try {
      for (const locale of ['en', 'ar'] as const) {
        editFixtureLesson(dirDuplicate, locale, (lesson) => {
          orderBlock(lesson).pictures![1]!.step = 0;
        });
      }
      const duplicate = checkAcademyContent(dirDuplicate);
      expect(duplicate.ok).toBe(false);
      expect(duplicate.issues.some((issue) => /at most one picture/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dirDuplicate, { recursive: true, force: true });
    }

    const dirPlaces = temporaryFixture('academy-media-places-');
    try {
      editFixtureLesson(dirPlaces, 'ar', (lesson) => {
        orderBlock(lesson).pictures![1]!.step = 1;
      });
      const places = checkAcademyContent(dirPlaces);
      expect(places.ok).toBe(false);
      expect(places.issues.some((issue) => /picture places differ/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dirPlaces, { recursive: true, force: true });
    }
  });

  it('warns about requested text in briefs and about long step lists without pictures', () => {
    const dir = temporaryFixture('academy-media-warnings-');
    try {
      for (const locale of ['en', 'ar'] as const) {
        editFixtureLesson(dir, locale, (lesson) => {
          orderBlock(lesson).pictures![0]!.picture.brief =
            'Close view of a valve with a printed label and text beside the pipe.';
          lesson.blocks.push({
            type: 'steps',
            heading: 'Extra steps',
            items: ['First item', 'Second item', 'Third item'],
          });
        });
      }
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(true);
      expect(result.issues.some((issue) => issue.severity === 'warning' && /should not ask for text/i.test(issue.reason))).toBe(true);
      expect(result.issues.some((issue) => issue.severity === 'warning' && /should include at least one step picture/i.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
