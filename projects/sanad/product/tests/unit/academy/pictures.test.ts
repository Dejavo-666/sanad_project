import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { applyLessonPictures } from '@/modules/academy/picture-merge';
import {
  briefHash,
  checkPictureManifests,
  lessonPictureSlots,
  pictureSafety,
  type PictureApplyEntry,
  type PictureManifest,
} from '@/modules/academy/pictures';
import type { Block, CoursesFile, LessonContent } from '@/modules/academy/types';
import { buildPictureQueue, parseQueueArgs } from '../../../scripts/academy/picture-queue';

const EN_IMAGE_BRIEF =
  '  Close view of a dry hand pointing at the oil dipstick on a cold engine bay.  ';
const EN_STEP_BRIEF = 'Gloved hand checking the coolant level beside a cold engine.';

function sampleContent(blocks: Block[], intro = 'Fixture lesson introduction.'): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro,
    blocks,
    keyPoints: ['Remember the safe order.'],
    exercise: { title: 'Practice', steps: ['Look at the engine bay safely.'], doneWhen: 'The parts are named.', safety: [] },
    quiz: [],
  };
}

function fixtureLesson(): LessonContent {
  return sampleContent([
    { type: 'image', heading: 'Engine bay', picture: { brief: EN_IMAGE_BRIEF, alt: 'Hand pointing at the oil dipstick.' }, caption: 'A cold engine bay.' },
    {
      type: 'steps',
      heading: 'Checks',
      items: ['First step text.', 'Second step text.'],
      pictures: [{ step: 1, picture: { brief: EN_STEP_BRIEF, alt: 'Gloved hand checking the coolant level.' } }],
    },
  ]);
}

async function makeWebp(options: {
  width?: number; height?: number; channels?: 3 | 4; quality?: number; exif?: boolean; noisy?: boolean; format?: 'webp' | 'png';
} = {}): Promise<Buffer> {
  const width = options.width ?? 1024;
  const height = options.height ?? 768;
  const channels = options.channels ?? 3;
  let pipeline = options.noisy
    ? sharp(crypto.randomBytes(width * height * 3), { raw: { width, height, channels: 3 } })
    : sharp({ create: { width, height, channels, background: channels === 4 ? { r: 11, g: 85, b: 99, alpha: 0.5 } : { r: 11, g: 85, b: 99 } } });
  if (options.exif) pipeline = pipeline.withExif({ IFD0: { Copyright: 'Sanad test' } });
  return options.format === 'png' ? pipeline.png().toBuffer() : pipeline.webp({ quality: options.quality ?? 75 }).toBuffer();
}

function makeRoots(): { base: string; root: string; lessons: string } {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-pictures-'));
  const root = path.join(base, 'pictures');
  const lessons = path.join(base, 'lessons');
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(lessons, { recursive: true });
  return { base, root, lessons };
}

function writeLesson(lessonsRoot: string, field: string, slug: string, content: LessonContent): void {
  const dir = path.join(lessonsRoot, field);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${slug}.en.json`), JSON.stringify(content));
}

function writeManifest(root: string, field: string, lesson: string, manifest: unknown): string {
  const dir = path.join(root, field, lesson);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'pictures.json'), typeof manifest === 'string' ? manifest : JSON.stringify(manifest));
  return dir;
}

function manifestEntry(slot: string, file: string, brief: string): PictureManifest['pictures'][number] {
  return { slot, file, brief, credit: 'ai_illustration', made: '2026-12-21', maker: 'gemini-antigravity' };
}

function singleManifest(brief = briefHash(EN_IMAGE_BRIEF)): PictureManifest {
  return { lesson: 'fixture-lesson', pictures: [manifestEntry('image:0', 'image-0.webp', brief)] };
}

describe('picture manifests and file rules', () => {
  it('hashes briefs after trimming and collapsing spaces, and changes on word edits', () => {
    const first = briefHash('  Close view of   a dry hand.  ');
    expect(first).toMatch(/^[0-9a-f]{16}$/);
    expect(first).toBe(briefHash('Close view of a dry hand.'));
    expect(first).not.toBe(briefHash('Close view of a wet hand.'));
  });

  it('passes a valid fixture and the real pictures folder', async () => {
    const { base, root, lessons } = makeRoots();
    try {
      writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson());
      const dir = writeManifest(root, 'automotive', 'fixture-lesson', {
        lesson: 'fixture-lesson',
        pictures: [
          manifestEntry('image:0', 'image-0.webp', briefHash(EN_IMAGE_BRIEF)),
          manifestEntry('steps:1:1', 'steps-1-1.webp', briefHash(EN_STEP_BRIEF)),
        ],
      });
      const picture = await makeWebp();
      fs.writeFileSync(path.join(dir, 'image-0.webp'), picture);
      fs.writeFileSync(path.join(dir, 'steps-1-1.webp'), picture);
      fs.writeFileSync(path.join(root, 'README.md'), '# Pictures');
      fs.writeFileSync(path.join(root, 'REDO.json'), '[]');
      expect(await checkPictureManifests(root, lessons)).toEqual([]);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
    expect(
      await checkPictureManifests(
        path.join(process.cwd(), 'content', 'academy', 'pictures'),
        path.join(process.cwd(), 'content', 'academy', 'lessons'),
      ),
    ).toEqual([]);
  });

  it('reports every manifest, slot, file and redo error with its file name', async () => {
    const good = await makeWebp();
    const filesFor = async (spec: { file?: Buffer; manifest?: unknown; redo?: unknown; extra?: string }) => {
      const { base, root, lessons } = makeRoots();
      writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson());
      const dir = writeManifest(root, 'automotive', 'fixture-lesson', spec.manifest ?? singleManifest());
      if (spec.file) fs.writeFileSync(path.join(dir, 'image-0.webp'), spec.file);
      if (spec.extra) fs.writeFileSync(path.join(dir, spec.extra), 'extra');
      if (spec.redo !== undefined) fs.writeFileSync(path.join(root, 'REDO.json'), JSON.stringify(spec.redo));
      const errors = await checkPictureManifests(root, lessons);
      fs.rmSync(base, { recursive: true, force: true });
      return errors.join('\n');
    };
    expect(await filesFor({ manifest: '{ not json' })).toContain('pictures.json');
    expect(await filesFor({
      file: good,
      manifest: { lesson: 'fixture-lesson', pictures: [manifestEntry('image:0', 'image-0.webp', briefHash(EN_IMAGE_BRIEF)), manifestEntry('image:0', 'image-0.webp', briefHash(EN_IMAGE_BRIEF))] },
    })).toContain('duplicate slot "image:0"');
    expect(await filesFor({
      file: good,
      manifest: { lesson: 'other-lesson', pictures: singleManifest().pictures },
    })).toContain('does not match its folder');
    expect(await filesFor({
      file: good,
      manifest: { lesson: 'fixture-lesson', pictures: [manifestEntry('steps:1:9', 'steps-1-9.webp', '0123456789abcdef')] },
    })).toContain('does not exist in the lesson');
    const stale = await filesFor({ file: good, manifest: singleManifest('0123456789abcdef') });
    expect(stale).toContain(
      'Picture image-0.webp no longer matches its slot: the slot\'s brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.',
    );
    expect(await filesFor({ file: await makeWebp({ width: 512, height: 384 }) })).toContain('1024 x 768');
    expect(await filesFor({ file: await makeWebp({ format: 'png' }) })).toContain('WebP');
    expect(await filesFor({ file: await makeWebp({ channels: 4 }) })).toContain('alpha channel');
    expect(await filesFor({ file: await makeWebp({ exif: true }) })).toContain('metadata');
    expect(await filesFor({ file: await makeWebp({ noisy: true, quality: 95 }) })).toContain('220 KB');
    expect(await filesFor({})).toContain('image-0.webp');
    expect(await filesFor({ file: good, extra: 'notes.txt' })).toContain('notes.txt');
    expect(await filesFor({ file: good, redo: [{ lesson: 'fixture-lesson' }] })).toContain('REDO.json');
  });

  it('reports a field or lesson with no folder', async () => {
    const picture = await makeWebp();
    for (const [field, lesson, expected] of [
      ['outdoors', 'fixture-lesson', 'field "outdoors" does not exist'],
      ['automotive', 'missing-lesson', 'lesson "missing-lesson" does not exist'],
    ] as const) {
      const { base, root, lessons } = makeRoots();
      try {
        writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson());
        const dir = writeManifest(root, field, lesson, {
          lesson,
          pictures: [manifestEntry('image:0', 'image-0.webp', briefHash(EN_IMAGE_BRIEF))],
        });
        fs.writeFileSync(path.join(dir, 'image-0.webp'), picture);
        expect((await checkPictureManifests(root, lessons)).join('\n')).toContain(expected);
      } finally {
        fs.rmSync(base, { recursive: true, force: true });
      }
    }
  });
});

describe('applyLessonPictures', () => {
  const imageHash = briefHash(EN_IMAGE_BRIEF);
  const stepHash = briefHash(EN_STEP_BRIEF);
  const entries: PictureApplyEntry[] = [
    { ...manifestEntry('image:0', 'image-0.webp', imageHash), sha256: 'sha-image' },
    { ...manifestEntry('steps:1:1', 'steps-1-1.webp', stepHash), sha256: 'sha-step' },
  ];
  const imported = new Map([['sha-image', 'upload-image'], ['sha-step', 'upload-step']]);

  it('fills the same places in English and Arabic without touching the source', () => {
    const en = fixtureLesson();
    const ar = sampleContent([
      { type: 'image', heading: 'حجرة المحرك', picture: { brief: 'وصف عربي للصورة', alt: 'يد تشير إلى مقياس الزيت.' }, caption: 'حجرة محرك باردة.' },
      {
        type: 'steps',
        heading: 'الفحوصات',
        items: ['الخطوة الأولى.', 'الخطوة الثانية.'],
        pictures: [{ step: 1, picture: { brief: 'وصف عربي لخطوة التبريد', alt: 'يد بقفازات تفحص التبريد.' } }],
      },
    ]);
    const before = JSON.stringify(ar);
    const result = applyLessonPictures(en, ar, entries, imported);
    expect(result.applied).toBe(2);
    expect(JSON.stringify(ar)).toBe(before);
    const image = result.content.blocks[0];
    expect(image?.type === 'image' ? image.picture.uploadId : null).toBe('upload-image');
    expect(image?.type === 'image' ? image.picture.credit : null).toBe('ai_illustration');
    const steps = result.content.blocks[1];
    const stepPicture = steps?.type === 'steps' ? steps.pictures?.[0]?.picture : null;
    expect(stepPicture?.uploadId).toBe('upload-step');
    expect(stepPicture?.credit).toBe('ai_illustration');
  });

  it('finds a moved block by its brief hash and never replaces an existing upload', () => {
    const moved = applyLessonPictures(
      fixtureLesson(),
      fixtureLesson(),
      [{ ...manifestEntry('steps:9:9', 'old-slot.webp', imageHash), sha256: 'sha-image' }],
      imported,
    );
    expect(moved.applied).toBe(1);
    const first = moved.content.blocks[0];
    expect(first?.type === 'image' ? first.picture.uploadId : null).toBe('upload-image');

    const own = fixtureLesson();
    const imageBlock = own.blocks[0];
    if (imageBlock?.type !== 'image') throw new Error('Expected image block');
    imageBlock.picture.uploadId = 'owner-upload';
    imageBlock.picture.credit = 'photo';
    const kept = applyLessonPictures(fixtureLesson(), own, entries, imported);
    expect(kept.applied).toBe(1);
    const after = kept.content.blocks[0];
    expect(after?.type === 'image' ? after.picture.uploadId : null).toBe('owner-upload');
    expect(after?.type === 'image' ? after.picture.credit : null).toBe('photo');
  });

  it('ignores entries whose brief hash no longer matches the English brief', () => {
    const result = applyLessonPictures(
      fixtureLesson(),
      fixtureLesson(),
      [{ ...manifestEntry('image:0', 'image-0.webp', '0000000000000000'), sha256: 'sha-image' }],
      imported,
    );
    expect(result.applied).toBe(0);
  });
});

describe('pictureSafety', () => {
  const normalBrief = 'A dry hand holding a clean cloth beside a closed toolbox.';
  function contentWithBrief(brief: string): LessonContent {
    return sampleContent([{ type: 'image', heading: 'Picture', picture: { brief, alt: 'A lesson picture.' }, caption: '' }]);
  }
  it('marks a picture next to a warning block, and dangerous topics', () => {
    const plainPicture = { brief: normalBrief, alt: 'A lesson picture.' };
    const stepsThenWarning = sampleContent([
      {
        type: 'steps',
        heading: 'Checks',
        items: ['Open the cap.', 'Look at the level.'],
        pictures: [{ step: 0, picture: plainPicture }],
      },
      { type: 'warning', body: 'Hot coolant can scald.' },
    ]);
    expect(pictureSafety({ field: 'plumbing', content: stepsThenWarning }, 'steps:0:0')).toBe('warning');
    const warningThenImage = sampleContent([
      { type: 'warning', body: 'Hot coolant can scald.' },
      { type: 'image', heading: 'Picture', picture: plainPicture, caption: '' },
    ]);
    expect(pictureSafety({ field: 'plumbing', content: warningThenImage }, 'image:1')).toBe('warning');
    const warningFarAway = sampleContent([
      { type: 'image', heading: 'Picture', picture: plainPicture, caption: '' },
      { type: 'text', heading: 'Next', body: 'Wipe the dipstick and read the level.' },
      { type: 'warning', body: 'Hot coolant can scald.' },
    ]);
    expect(pictureSafety({ field: 'plumbing', content: warningFarAway }, 'image:0')).toBe('normal');
    expect(pictureSafety({
      field: 'plumbing',
      moduleTitle: { en: 'Working safely with gas appliances', ar: 'العمل بأمان مع الغاز' },
      content: contentWithBrief(normalBrief),
    }, 'image:0')).toBe('danger');
    expect(pictureSafety({ field: 'electrical', content: contentWithBrief(normalBrief) }, 'image:0')).toBe('danger');
  });
  it('matches list words as whole words in English and Arabic, and leaves safe text normal', () => {
    expect(pictureSafety({ field: 'plumbing', content: contentWithBrief(normalBrief) }, 'image:0')).toBe('normal');
    expect(pictureSafety({ field: 'plumbing', content: contentWithBrief('Close view of safety glasses on the bench.') }, 'image:0')).toBe('danger');
    expect(pictureSafety({ field: 'plumbing', content: contentWithBrief('لقطة قريبة ليد ترتدي قفازات واقية بجانب المضخة.') }, 'image:0')).toBe('danger');
    expect(pictureSafety({ field: 'gardening', content: contentWithBrief('A clean cart with a handle beside gasoline cans.') }, 'image:0')).toBe('normal');
    expect(pictureSafety({ field: 'gardening', content: contentWithBrief('تفصيل ملابس قطنية على طاولة خشبية في ورشة صغيرة.') }, 'image:0')).toBe('normal');
  });
  it('covers prefixes, pronouns and plural forms without matching inside longer words', () => {
    for (const word of ['gloved hands', 'lifting a load', 'two jacks', 'tall ladders', 'wet roofs', 'sharp blades']) {
      expect(pictureSafety({ field: 'plumbing', content: contentWithBrief(`Close view of ${word} on a bench.`) }, 'image:0')).toBe('danger');
    }
    for (const suffix of ['', 'ك', 'ه', 'ها', 'هما', 'هم', 'هن', 'كم', 'كما', 'كن', 'نا', 'ني', 'ي']) {
      expect(pictureSafety({ field: 'plumbing', content: contentWithBrief(`لقطة قريبة تظهر رافعت${suffix} بجانب السيارة.`) }, 'image:0')).toBe('danger');
    }
    for (const phrase of ['بالرافعة', 'والرافعة', 'قفازاتها', 'قفازاتك']) {
      expect(pictureSafety({ field: 'plumbing', content: contentWithBrief(`لقطة قريبة تعرض ${phrase} في الورشة.`) }, 'image:0')).toBe('danger');
    }
    for (const phrase of ['أساسيات التنسيق في الحديقة.', 'صورة لرجل كبير بجانب نافذة.', 'A cartridge under the car.']) {
      expect(pictureSafety({ field: 'gardening', content: contentWithBrief(phrase) }, 'image:0')).toBe('normal');
    }
  });
});

function outlineLesson(slug: string) {
  return {
    slug,
    title: { en: `Lesson ${slug}`, ar: `درس ${slug}` },
    objectives: [{ en: 'First objective', ar: 'الهدف الأول' }, { en: 'Second objective', ar: 'الهدف الثاني' }],
    requires: [],
    minutes: 10,
  };
}

function category(slug: string, moduleSlug: string, lessons: string[]): CoursesFile['categories'][number] {
  return {
    slug,
    levels: [{
      level: 1,
      modules: [{
        slug: moduleSlug,
        title: { en: `${slug} basics`, ar: `أساسيات ${slug}` },
        summary: { en: `${slug} summary`, ar: 'ملخص' },
        lessons: lessons.map(outlineLesson),
      }],
    }],
  };
}

function queueFixture(): { base: string; academy: string; pictures: string } {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-queue-'));
  const academy = path.join(base, 'academy');
  const pictures = path.join(base, 'pictures');
  fs.mkdirSync(path.join(academy, 'lessons'), { recursive: true });
  fs.mkdirSync(pictures, { recursive: true });
  const courses: CoursesFile = {
    version: 1,
    categories: [
      category('gardening', 'garden-mods', ['garden-lesson']),
      category('plumbing', 'plumb-mods', ['plumb-redo']),
      category('automotive', 'auto-mods', ['auto-first', 'auto-second']),
      category('electrical', 'elec-mods', ['elec-lesson']),
    ],
  };
  fs.writeFileSync(path.join(academy, 'courses.json'), JSON.stringify(courses));
  const longStep = `Step text ${'that continues with careful detail '.repeat(14)}end.`;
  const autoFirst = sampleContent([
    {
      type: 'image',
      heading: 'Long heading for the first picture',
      picture: { brief: 'Close view of safety glasses beside a cold engine.', alt: 'Safety glasses.' },
      caption: 'Caption text for the picture.',
    },
    {
      type: 'steps',
      heading: 'Steps',
      items: ['First item.', longStep],
      pictures: [{ step: 1, picture: { brief: 'A normal hand pointing at a hose.', alt: 'Hand pointing at a hose.' } }],
    },
  ]);
  const autoSecond = sampleContent([
    { type: 'image', heading: 'Second lesson picture', picture: { brief: 'Another normal picture brief for the second lesson.', alt: 'A normal view.' }, caption: '' },
  ]);
  const plumbRedo = sampleContent([
    { type: 'image', heading: 'Plumbing picture', picture: { brief: 'A normal plumbing picture brief on a clean bench.', alt: 'Plumbing view.' }, caption: '' },
    {
      type: 'steps',
      heading: 'Plumbing steps',
      items: ['First plumbing step.', 'Second plumbing step.'],
      pictures: [{ step: 1, picture: { brief: 'A gloved hand near a drain trap.', alt: 'A gloved hand near a trap.' } }],
    },
  ]);
  const elecLesson = sampleContent([
    { type: 'image', heading: 'Panel', picture: { brief: 'A closed breaker panel on a tidy wall.', alt: 'A closed breaker panel.' }, caption: '' },
    {
      type: 'steps',
      heading: 'Steps',
      items: ['First electrical step.'],
      pictures: [{ step: 0, picture: { brief: 'A hand pointing at a labelled switch.', alt: 'Hand pointing at a switch.' } }],
    },
  ]);
  const gardenLesson = sampleContent([
    { type: 'image', heading: 'Garden', picture: { brief: 'A watering can beside a young plant.', alt: 'Watering can by a plant.' }, caption: '' },
  ]);
  const lessonsRoot = path.join(academy, 'lessons');
  writeLesson(lessonsRoot, 'automotive', 'auto-first', autoFirst);
  writeLesson(lessonsRoot, 'automotive', 'auto-second', autoSecond);
  writeLesson(lessonsRoot, 'plumbing', 'plumb-redo', plumbRedo);
  writeLesson(lessonsRoot, 'electrical', 'elec-lesson', elecLesson);
  writeLesson(lessonsRoot, 'gardening', 'garden-lesson', gardenLesson);
  writeManifest(pictures, 'automotive', 'auto-second', {
    lesson: 'auto-second',
    pictures: [manifestEntry('image:0', 'image-0.webp', briefHash('Another normal picture brief for the second lesson.'))],
  });
  fs.writeFileSync(path.join(pictures, 'REDO.json'), JSON.stringify([
    { lesson: 'plumb-redo', slot: 'steps:1:1', brief: briefHash('A gloved hand near a drain trap.'), reason: 'Wrong tool shown', rejected: '2026-12-20', tries: 1 },
    { lesson: 'elec-lesson', slot: 'image:0', brief: briefHash('A closed breaker panel on a tidy wall.'), reason: 'Too many', rejected: '2026-12-20', tries: 2 },
    { lesson: 'garden-lesson', slot: 'image:0', brief: '0000000000000000', reason: 'Stale redo', rejected: '2026-12-20', tries: 1 },
  ]));
  return { base, academy, pictures };
}

describe('picture queue', () => {
  it('orders redos first, then fields, lessons and slots, and leaves out tries 2 and stale redos', () => {
    const { base, academy, pictures } = queueFixture();
    try {
      const output = buildPictureQueue({ academyRoot: academy, picturesRoot: pictures, limit: 30 });
      expect(output.made).toBe(1);
      expect(output.slots).toBe(8);
      expect(output.queue[0]).toMatchObject({
        field: 'plumbing',
        lesson: 'plumb-redo',
        slot: 'steps:1:1',
        redo: { reason: 'Wrong tool shown', tries: 1 },
      });
      expect(output.queue[0]?.briefHash).toBe(briefHash('A gloved hand near a drain trap.'));
      expect(output.queue[0]?.safety).toBe('danger');
      const normal = output.queue.slice(1);
      expect(normal.map((entry) => `${entry.field}:${entry.lesson}:${entry.slot}`)).toEqual([
        'automotive:auto-first:image:0',
        'automotive:auto-first:steps:1:1',
        'plumbing:plumb-redo:image:0',
        'electrical:elec-lesson:steps:1:0',
        'gardening:garden-lesson:image:0',
      ]);
      expect(normal.find((entry) => entry.lesson === 'elec-lesson' && entry.slot === 'image:0')).toBeUndefined();
      expect(normal.find((entry) => entry.lesson === 'garden-lesson')?.redo).toBeUndefined();
      expect(normal.find((entry) => entry.lesson === 'elec-lesson')?.safety).toBe('danger');
      expect(normal.find((entry) => entry.lesson === 'plumb-redo' && entry.slot === 'image:0')?.safety).toBe('normal');
      expect(normal.find((entry) => entry.lesson === 'garden-lesson')?.safety).toBe('normal');
      expect(normal.find((entry) => entry.lesson === 'auto-first' && entry.slot === 'steps:1:1')?.safety).toBe('normal');
      const longContext = normal.find((entry) => entry.lesson === 'auto-first' && entry.slot === 'steps:1:1')?.context ?? '';
      expect(longContext.length).toBeLessThanOrEqual(300);
      expect(longContext.length).toBeGreaterThan(250);
      expect(longContext.startsWith('Step text that continues')).toBe(true);
      const imageContext = normal.find((entry) => entry.lesson === 'auto-first' && entry.slot === 'image:0')?.context ?? '';
      expect(imageContext).toBe('Long heading for the first picture — Caption text for the picture.');
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('stops before a lesson that would pass the limit, unless it is the first lesson', () => {
    const { base, academy, pictures } = queueFixture();
    try {
      fs.rmSync(path.join(pictures, 'REDO.json'), { force: true });
      const slotsFor = (limit: number) =>
        buildPictureQueue({ academyRoot: academy, picturesRoot: pictures, limit }).queue.map(
          (entry) => `${entry.lesson}:${entry.slot}`,
        );
      const firstTwo = ['auto-first:image:0', 'auto-first:steps:1:1'];
      expect(slotsFor(3)).toEqual(firstTwo);
      expect(slotsFor(1)).toEqual(firstTwo);
      expect(slotsFor(4)).toEqual([...firstTwo, 'plumb-redo:image:0', 'plumb-redo:steps:1:1']);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('parses queue arguments and lists canonical picture slots', () => {
    expect(parseQueueArgs(['--limit', '30', '--out', 'queue.json'])).toEqual({ limit: 30, out: 'queue.json' });
    expect(parseQueueArgs(['--limit=12'])).toEqual({ limit: 12, out: null });
    expect(() => parseQueueArgs([])).toThrow(/--limit/);
    expect(() => parseQueueArgs(['--limit', '0'])).toThrow(/positive/);
    expect(lessonPictureSlots(fixtureLesson()).map((slot) => slot.slot)).toEqual(['image:0', 'steps:1:1']);
  });
});
