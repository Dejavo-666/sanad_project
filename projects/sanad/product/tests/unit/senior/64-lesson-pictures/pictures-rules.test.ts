import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { applyLessonPictures } from '@/modules/academy/picture-merge';
import {
  briefHash,
  checkPictureFile,
  checkPictureManifests,
  type PictureApplyEntry,
  type PictureManifest,
} from '@/modules/academy/pictures';
import type { Block, CoursesFile, LessonContent } from '@/modules/academy/types';
import {
  buildPictureQueue,
  parseQueueArgs,
} from '../../../../scripts/academy/picture-queue';

const EN_IMAGE_BRIEF =
  'Close view of a dry hand pointing at the oil dipstick on a cold engine bay.';
const EN_STEP_BRIEF = 'Gloved hand checking the coolant level beside a cold engine.';

function sampleContent(blocks: Block[], intro = 'Fixture lesson introduction.'): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro,
    blocks,
    keyPoints: ['Remember the safe order.'],
    exercise: {
      title: 'Practice',
      steps: ['Look at the engine bay safely.'],
      doneWhen: 'The parts are named.',
      safety: [],
    },
    quiz: [],
  };
}

function fixtureLesson(imageBrief = EN_IMAGE_BRIEF): LessonContent {
  return sampleContent([
    {
      type: 'image',
      heading: 'Engine bay',
      picture: { brief: imageBrief, alt: 'Hand pointing at the oil dipstick.' },
      caption: 'A cold engine bay.',
    },
    {
      type: 'steps',
      heading: 'Checks',
      items: ['First step text.', 'Second step text.'],
      pictures: [
        { step: 1, picture: { brief: EN_STEP_BRIEF, alt: 'Gloved hand checking the coolant level.' } },
      ],
    },
  ]);
}

async function makeWebp(options: {
  width?: number;
  height?: number;
  channels?: 3 | 4;
  quality?: number;
  exif?: boolean;
  noisy?: boolean;
  format?: 'webp' | 'png';
} = {}): Promise<Buffer> {
  const width = options.width ?? 1024;
  const height = options.height ?? 768;
  const channels = options.channels ?? 3;
  let pipeline = options.noisy
    ? sharp(crypto.randomBytes(width * height * 3), {
        raw: { width, height, channels: 3 },
      })
    : sharp({
        create: {
          width,
          height,
          channels,
          background:
            channels === 4
              ? { r: 11, g: 85, b: 99, alpha: 0.5 }
              : { r: 11, g: 85, b: 99 },
        },
      });
  if (options.exif) pipeline = pipeline.withExif({ IFD0: { Copyright: 'Sanad test' } });
  return options.format === 'png'
    ? pipeline.png().toBuffer()
    : pipeline.webp({ quality: options.quality ?? 75 }).toBuffer();
}

function makeRoots(): { base: string; root: string; lessons: string } {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-senior-pictures-'));
  const root = path.join(base, 'pictures');
  const lessons = path.join(base, 'lessons');
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(lessons, { recursive: true });
  return { base, root, lessons };
}

function writeLesson(
  lessonsRoot: string,
  field: string,
  slug: string,
  content: LessonContent,
): void {
  const dir = path.join(lessonsRoot, field);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${slug}.en.json`), JSON.stringify(content));
}

function writeManifest(
  root: string,
  field: string,
  lesson: string,
  manifest: unknown,
): string {
  const dir = path.join(root, field, lesson);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'pictures.json'),
    typeof manifest === 'string' ? manifest : JSON.stringify(manifest),
  );
  return dir;
}

function manifestEntry(
  slot: string,
  file: string,
  brief: string,
): PictureManifest['pictures'][number] {
  return {
    slot,
    file,
    brief,
    credit: 'ai_illustration',
    made: '2026-12-21',
    maker: 'gemini-antigravity',
  };
}

function singleManifest(brief = briefHash(EN_IMAGE_BRIEF)): PictureManifest {
  return {
    lesson: 'fixture-lesson',
    pictures: [manifestEntry('image:0', 'image-0.webp', brief)],
  };
}

describe('picture manifests and file rules edge cases', () => {
  it('normalizes tabs, newlines and Unicode spaces in briefHash', () => {
    const base = briefHash('Close view of a dry hand on a cold engine.');
    expect(base).toMatch(/^[0-9a-f]{16}$/);
    expect(
      briefHash('  Close\tview\nof a\u00a0dry hand   on a cold engine.  '),
    ).toBe(base);
    expect(briefHash('Close view of a wet hand on a cold engine.')).not.toBe(base);
  });

  it('accepts a picture at the exact size with no metadata or alpha', async () => {
    expect(await checkPictureFile(await makeWebp())).toEqual([]);
  });

  it('rejects wrong size, alpha channel, metadata, PNG and non-image bytes', async () => {
    expect((await checkPictureFile(await makeWebp({ width: 1024, height: 769 }))).join(' ')).toContain(
      '1024 x 768',
    );
    expect((await checkPictureFile(await makeWebp({ width: 2048, height: 1536 }))).join(' ')).toContain(
      '1024 x 768',
    );
    expect((await checkPictureFile(await makeWebp({ channels: 4 }))).join(' ')).toContain(
      'alpha channel',
    );
    expect((await checkPictureFile(await makeWebp({ exif: true }))).join(' ')).toContain(
      'metadata',
    );
    expect((await checkPictureFile(await makeWebp({ format: 'png' }))).join(' ')).toContain(
      'WebP',
    );
    expect((await checkPictureFile(Buffer.from('not an image'))).join(' ')).toContain('WebP');
  });

  it('reports a picture over 220 KB', async () => {
    const big = await makeWebp({ noisy: true, quality: 95 });
    expect(big.byteLength).toBeGreaterThan(220 * 1024);
    expect((await checkPictureFile(big)).join(' ')).toContain('220 KB');
  });

  it('accepts a brief hash that matches after whitespace normalization in the lesson file', async () => {
    const { base, root, lessons } = makeRoots();
    try {
      const oddBrief = '  Close\tview of a dry hand\npointing at the oil dipstick.   ';
      writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson(oddBrief));
      const dir = writeManifest(root, 'automotive', 'fixture-lesson', {
        lesson: 'fixture-lesson',
        pictures: [
          manifestEntry(
            'image:0',
            'image-0.webp',
            briefHash('Close view of a dry hand pointing at the oil dipstick.'),
          ),
        ],
      });
      fs.writeFileSync(path.join(dir, 'image-0.webp'), await makeWebp());
      expect(await checkPictureManifests(root, lessons)).toEqual([]);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('reports unlisted WebP files with and without a manifest folder', async () => {
    const { base, root, lessons } = makeRoots();
    try {
      writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson());
      const dir = writeManifest(root, 'automotive', 'fixture-lesson', singleManifest());
      const picture = await makeWebp();
      fs.writeFileSync(path.join(dir, 'image-0.webp'), picture);
      fs.writeFileSync(path.join(dir, 'extra.webp'), picture);
      const ghostDir = path.join(root, 'automotive', 'ghost-lesson');
      fs.mkdirSync(ghostDir, { recursive: true });
      fs.writeFileSync(path.join(ghostDir, 'ghost.webp'), picture);
      const errors = (await checkPictureManifests(root, lessons)).join('\n');
      expect(errors).toContain('fixture-lesson/extra.webp');
      expect(errors).toContain('ghost-lesson/ghost.webp');
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('reports REDO entries with an impossible date or an invalid try count', async () => {
    const { base, root, lessons } = makeRoots();
    try {
      writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson());
      fs.writeFileSync(
        path.join(root, 'REDO.json'),
        JSON.stringify([
          {
            lesson: 'fixture-lesson',
            slot: 'image:0',
            brief: briefHash(EN_IMAGE_BRIEF),
            reason: 'Wrong angle shown',
            rejected: '2026-02-30',
            tries: 3,
          },
        ]),
      );
      const errors = (await checkPictureManifests(root, lessons)).join('\n');
      expect(errors).toContain('REDO.json');
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('accepts a valid manifest with a matching REDO entry', async () => {
    const { base, root, lessons } = makeRoots();
    try {
      writeLesson(lessons, 'automotive', 'fixture-lesson', fixtureLesson());
      const dir = writeManifest(root, 'automotive', 'fixture-lesson', singleManifest());
      fs.writeFileSync(path.join(dir, 'image-0.webp'), await makeWebp());
      fs.writeFileSync(
        path.join(root, 'REDO.json'),
        JSON.stringify([
          {
            lesson: 'fixture-lesson',
            slot: 'steps:1:1',
            brief: briefHash(EN_STEP_BRIEF),
            reason: 'The glove was the wrong colour',
            rejected: '2026-12-20',
            tries: 2,
          },
        ]),
      );
      expect(await checkPictureManifests(root, lessons)).toEqual([]);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });
});

describe('applyLessonPictures on order blocks and moved blocks', () => {
  it('fills order-block step pictures in English and Arabic from the English brief', () => {
    const en = sampleContent([
      {
        type: 'order',
        heading: 'Order',
        items: ['First step.', 'Second step.'],
        pictures: [
          { step: 0, picture: { brief: EN_STEP_BRIEF, alt: 'English alt.' } },
        ],
      },
    ]);
    const ar = sampleContent([
      {
        type: 'order',
        heading: 'الترتيب',
        items: ['الخطوة الأولى.', 'الخطوة الثانية.'],
        pictures: [
          { step: 0, picture: { brief: 'وصف عربي للخطوة.', alt: 'نص بديل عربي.' } },
        ],
      },
    ]);
    const entries: PictureApplyEntry[] = [
      {
        ...manifestEntry('steps:0:0', 'steps-0-0.webp', briefHash(EN_STEP_BRIEF)),
        sha256: 'sha-order-step',
      },
    ];
    const result = applyLessonPictures(
      en,
      ar,
      entries,
      new Map([['sha-order-step', 'upload-order-step']]),
    );
    expect(result.applied).toBe(1);
    const block = result.content.blocks[0];
    expect(block?.type === 'order' ? block.pictures?.[0]?.picture.uploadId : null).toBe(
      'upload-order-step',
    );
    expect(block?.type === 'order' ? block.pictures?.[0]?.picture.credit : null).toBe(
      'ai_illustration',
    );
  });

  it('finds a moved block entry by its brief hash even when the slot id differs', () => {
    const en = fixtureLesson();
    const entries: PictureApplyEntry[] = [
      {
        ...manifestEntry('steps:5:0', 'steps-5-0.webp', briefHash(EN_IMAGE_BRIEF)),
        sha256: 'sha-moved-image',
      },
    ];
    const result = applyLessonPictures(
      en,
      fixtureLesson(),
      entries,
      new Map([['sha-moved-image', 'upload-moved-image']]),
    );
    expect(result.applied).toBe(1);
    const block = result.content.blocks[0];
    expect(block?.type === 'image' ? block.picture.uploadId : null).toBe(
      'upload-moved-image',
    );
  });

  it('never replaces an existing upload id and does not count it as applied', () => {
    const own = fixtureLesson();
    const imageBlock = own.blocks[0];
    if (imageBlock?.type !== 'image') throw new Error('Expected an image block');
    imageBlock.picture.uploadId = 'owner-upload';
    imageBlock.picture.credit = 'drawing';
    const entries: PictureApplyEntry[] = [
      {
        ...manifestEntry('image:0', 'image-0.webp', briefHash(EN_IMAGE_BRIEF)),
        sha256: 'sha-image',
      },
    ];
    const result = applyLessonPictures(
      fixtureLesson(),
      own,
      entries,
      new Map([['sha-image', 'imported-upload']]),
    );
    expect(result.applied).toBe(0);
    const after = result.content.blocks[0];
    expect(after?.type === 'image' ? after.picture.uploadId : null).toBe('owner-upload');
    expect(after?.type === 'image' ? after.picture.credit : null).toBe('drawing');
  });
});

function outlineLesson(slug: string) {
  return {
    slug,
    title: { en: `Lesson ${slug}`, ar: `درس ${slug}` },
    objectives: [
      { en: 'First objective', ar: 'الهدف الأول' },
      { en: 'Second objective', ar: 'الهدف الثاني' },
    ],
    requires: [],
    minutes: 10,
  };
}

function category(slug: string, moduleSlug: string, lessons: string[]) {
  return {
    slug,
    levels: [
      {
        level: 1 as const,
        modules: [
          {
            slug: moduleSlug,
            title: { en: `${slug} basics`, ar: `أساسيات ${slug}` },
            summary: { en: `${slug} summary`, ar: 'ملخص' },
            lessons: lessons.map(outlineLesson),
          },
        ],
      },
    ],
  };
}

function queueFixture(): {
  base: string;
  academy: string;
  pictures: string;
} {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-senior-queue-'));
  const academy = path.join(base, 'academy');
  const pictures = path.join(base, 'pictures');
  fs.mkdirSync(path.join(academy, 'lessons'), { recursive: true });
  fs.mkdirSync(pictures, { recursive: true });
  const courses = {
    version: 1,
    categories: [category('automotive', 'auto-mods', ['step-order-lesson'])],
  } as CoursesFile;
  fs.writeFileSync(path.join(academy, 'courses.json'), JSON.stringify(courses));
  return { base, academy, pictures };
}

describe('picture queue edge cases', () => {
  it('orders step picture slots by step number inside a lesson', () => {
    const { base, academy, pictures } = queueFixture();
    try {
      const content = sampleContent([
        {
          type: 'steps',
          heading: 'Do the steps in order',
          items: ['First step.', 'Second step.', 'Third step.'],
          pictures: [
            {
              step: 2,
              picture: {
                brief: 'Close view of the third step in the routine.',
                alt: 'Third step.',
              },
            },
            {
              step: 0,
              picture: {
                brief: 'Close view of the first step in the routine.',
                alt: 'First step.',
              },
            },
          ],
        },
      ]);
      writeLesson(academy + '/lessons', 'automotive', 'step-order-lesson', content);
      const output = buildPictureQueue({
        academyRoot: academy,
        picturesRoot: pictures,
        limit: 10,
      });
      expect(output.queue.map((entry) => entry.slot)).toEqual([
        'steps:0:0',
        'steps:0:2',
      ]);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('cuts context by Unicode code points and skips entries with tries 2', () => {
    const { base, academy, pictures } = queueFixture();
    try {
      const longStep = `😀 ${'Carefully inspect the part before touching it. '.repeat(12)}end.`;
      const content = sampleContent([
        {
          type: 'steps',
          heading: 'Steps',
          items: [longStep],
          pictures: [
            {
              step: 0,
              picture: {
                brief: 'Close view of a hand inspecting the part on the bench.',
                alt: 'Hand inspecting a part.',
              },
            },
          ],
        },
        {
          type: 'image',
          heading: 'Blocked picture',
          picture: {
            brief: 'A picture the owner will create in the editor.',
            alt: 'Editor will supply this picture.',
          },
          caption: '',
        },
      ]);
      writeLesson(academy + '/lessons', 'automotive', 'step-order-lesson', content);
      const slot = 'image:1';
      fs.writeFileSync(
        path.join(pictures, 'REDO.json'),
        JSON.stringify([
          {
            lesson: 'step-order-lesson',
            slot,
            brief: briefHash('A picture the owner will create in the editor.'),
            reason: 'Second failure goes to the editor',
            rejected: '2026-12-20',
            tries: 2,
          },
        ]),
      );
      const output = buildPictureQueue({
        academyRoot: academy,
        picturesRoot: pictures,
        limit: 10,
      });
      expect(output.queue.map((entry) => entry.slot)).toEqual(['steps:0:0']);
      const context = output.queue[0]?.context ?? '';
      expect(Array.from(context).length).toBeLessThanOrEqual(300);
      expect(context.startsWith('😀 Carefully inspect')).toBe(true);
      expect(output.queue[0]?.redo).toBeUndefined();
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('accepts whole-lesson overflow only for the first queued lesson', () => {
    const { base, academy, pictures } = queueFixture();
    try {
      const content = sampleContent([
        {
          type: 'steps',
          heading: 'Steps',
          items: ['One.', 'Two.'],
          pictures: [
            { step: 0, picture: { brief: 'Close view of the first step on the bench.', alt: 'One.' } },
            { step: 1, picture: { brief: 'Close view of the second step on the bench.', alt: 'Two.' } },
          ],
        },
      ]);
      writeLesson(academy + '/lessons', 'automotive', 'step-order-lesson', content);
      const output = buildPictureQueue({
        academyRoot: academy,
        picturesRoot: pictures,
        limit: 1,
      });
      expect(output.queue.map((entry) => entry.slot)).toEqual([
        'steps:0:0',
        'steps:0:1',
      ]);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });

  it('rejects missing or non-positive queue arguments', () => {
    expect(parseQueueArgs(['--limit', '30'])).toEqual({ limit: 30, out: null });
    expect(() => parseQueueArgs([])).toThrow(/--limit/);
    expect(() => parseQueueArgs(['--limit', '0'])).toThrow();
    expect(() => parseQueueArgs(['--limit', '2.5'])).toThrow();
    expect(() => parseQueueArgs(['--limit', '5', '--unknown'])).toThrow();
    expect(() => parseQueueArgs(['--limit', '5', '--out'])).toThrow();
  });
});
