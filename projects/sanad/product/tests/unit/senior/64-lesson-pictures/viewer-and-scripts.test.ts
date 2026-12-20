import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  createElement,
  type ComponentType,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import enAcademy from '../../../../messages/en/academy.json';
import arAcademy from '../../../../messages/ar/academy.json';
import { LessonPicture } from '@/modules/academy/components/LessonPicture';
import { lessonPictureViewerImage } from '@/modules/academy/lesson-picture-viewer';
import { briefHash } from '@/modules/academy/pictures';
import type { LessonContent, Picture } from '@/modules/academy/types';
import { parseImportPicturesArgs } from '../../../../scripts/academy/import-pictures';
import {
  parseSheetArgs,
  runPictureSheets,
} from '../../../../scripts/academy/picture-sheets';

const basePicture: Picture = {
  brief: 'Close view of a dry hand pointing at a coolant reservoir on a cold engine.',
  alt: 'Hand pointing at the coolant reservoir.',
  uploadId: 'upload-123',
  credit: 'ai_illustration',
};

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function renderPicture(
  props: Parameters<typeof LessonPicture>[0],
  locale: 'en' | 'ar' = 'en',
): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: { academy: locale === 'en' ? enAcademy : arAcademy },
      },
      createElement(LessonPicture, props),
    ),
  );
}

function sampleContent(blocks: LessonContent['blocks']): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro: 'Fixture lesson introduction.',
    blocks,
    keyPoints: ['Remember the safe order.'],
    exercise: {
      title: 'Practice',
      steps: ['Look at the bench safely.'],
      doneWhen: 'The parts are named.',
      safety: [],
    },
    quiz: [],
  };
}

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

async function writeSheetsFixture(): Promise<{
  base: string;
  academy: string;
  manifestPath: string;
  out: string;
}> {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-senior-sheets-'));
  const academy = path.join(base, 'academy');
  const pictures = path.join(base, 'pictures');
  const out = path.join(base, 'out');
  const lessonsDir = path.join(academy, 'lessons', 'gardening');
  const pictureDir = path.join(pictures, 'gardening', 'sheet-lesson');
  fs.mkdirSync(lessonsDir, { recursive: true });
  fs.mkdirSync(pictureDir, { recursive: true });
  const courses = {
    version: 1,
    categories: [
      {
        slug: 'gardening',
        levels: [
          {
            level: 1,
            modules: [
              {
                slug: 'garden-basics',
                title: { en: 'Garden basics', ar: 'أساسيات الحديقة' },
                summary: { en: 'Gardening basics', ar: 'ملخص' },
                lessons: [outlineLesson('sheet-lesson')],
              },
            ],
          },
        ],
      },
    ],
  };
  fs.writeFileSync(path.join(academy, 'courses.json'), JSON.stringify(courses));
  const safeBrief = 'A clean wooden bench with a folded cloth beside a plant pot.';
  const dangerBrief = 'A hand wearing safety glasses beside the garden bench.';
  const lesson = sampleContent([
    {
      type: 'image',
      heading: 'Garden bench',
      picture: { brief: safeBrief, alt: 'A clean garden bench.' },
      caption: 'Ready to start.',
    },
    {
      type: 'steps',
      heading: 'Prepare the bench',
      items: ['Wipe the bench and put on your safety glasses.'],
      pictures: [
        {
          step: 0,
          picture: { brief: dangerBrief, alt: 'Safety glasses beside the bench.' },
        },
      ],
    },
  ]);
  fs.writeFileSync(
    path.join(lessonsDir, 'sheet-lesson.en.json'),
    JSON.stringify(lesson),
  );
  const manifestPath = path.join(pictureDir, 'pictures.json');
  fs.writeFileSync(
    manifestPath,
    JSON.stringify({
      lesson: 'sheet-lesson',
      pictures: [
        {
          slot: 'image:0',
          file: 'image-0.webp',
          brief: briefHash(safeBrief),
          credit: 'ai_illustration',
          made: '2026-12-21',
          maker: 'gemini-antigravity',
        },
        {
          slot: 'steps:1:0',
          file: 'steps-1-0.webp',
          brief: briefHash(dangerBrief),
          credit: 'ai_illustration',
          made: '2026-12-21',
          maker: 'gemini-antigravity',
        },
      ],
    }),
  );
  const picture = await sharp({
    create: {
      width: 1024,
      height: 768,
      channels: 3,
      background: { r: 11, g: 85, b: 99 },
    },
  })
    .webp({ quality: 75 })
    .toBuffer();
  fs.writeFileSync(path.join(pictureDir, 'image-0.webp'), picture);
  fs.writeFileSync(path.join(pictureDir, 'steps-1-0.webp'), picture);
  return { base, academy, manifestPath, out };
}

describe('senior lesson picture viewer helper', () => {
  it('builds the full-size image using the trimmed upload id and a separate credit line', () => {
    const image = lessonPictureViewerImage(
      { ...basePicture, uploadId: '  upload-123  ' },
      '  Checking the coolant level  ',
      ' AI illustration ',
    );
    expect(image).toEqual({
      id: 'upload-123',
      src: '/api/uploads/upload-123',
      alt: 'Hand pointing at the coolant reservoir.',
      caption: 'Checking the coolant level\nAI illustration',
    });
  });

  it('returns null for missing or blank upload ids and encodes unusual ids in the URL', () => {
    expect(lessonPictureViewerImage({ ...basePicture, uploadId: undefined })).toBeNull();
    expect(lessonPictureViewerImage({ ...basePicture, uploadId: '\t ' })).toBeNull();
    const image = lessonPictureViewerImage({
      ...basePicture,
      uploadId: 'upload/with space',
    });
    expect(image?.id).toBe('upload/with space');
    expect(image?.src).toBe('/api/uploads/upload%2Fwith%20space');
    expect(image?.caption).toBeUndefined();
  });

  it('keeps Arabic credit labels and omits blank caption parts', () => {
    const arabic = lessonPictureViewerImage(
      basePicture,
      '   ',
      'رسم توضيحي بالذكاء الاصطناعي',
    );
    expect(arabic?.caption).toBe('رسم توضيحي بالذكاء الاصطناعي');
    expect(lessonPictureViewerImage(basePicture, '', '')).toEqual({
      id: 'upload-123',
      src: '/api/uploads/upload-123',
      alt: 'Hand pointing at the coolant reservoir.',
    });
  });
});

describe('senior LessonPicture rendering', () => {
  it('renders the thumbnail button with a decorative zoom icon and AI credit label', () => {
    const html = renderPicture({
      picture: basePicture,
      caption: 'Checking the coolant level',
    });
    expect(html).toContain('data-testid="lesson-picture"');
    expect(html).toContain('aria-label="Open larger picture"');
    expect(html).toContain('src="/api/uploads/upload-123/thumb"');
    expect(html).toContain('alt="Hand pointing at the coolant reservoir."');
    expect(html).toContain('lucide-zoom-in');
    expect(html.match(/aria-hidden="true"/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(html).toContain('AI illustration');
    expect(html).toContain('Checking the coolant level');
  });

  it('renders Arabic labels and respects the learner empty-slot versus admin wanted box', () => {
    const arabic = renderPicture(
      { picture: basePicture, caption: 'فحص مستوى سائل التبريد' },
      'ar',
    );
    expect(arabic).toContain('aria-label="فتح الصورة بحجم أكبر"');
    expect(arabic).toContain('رسم توضيحي بالذكاء الاصطناعي');

    const empty = { ...basePicture, uploadId: undefined, credit: undefined };
    expect(renderPicture({ picture: empty }, 'en')).toBe('');
    const admin = renderPicture({ picture: empty, isAdmin: true }, 'en');
    expect(admin).toContain('data-testid="lesson-picture-wanted"');
    expect(admin).toContain('Picture wanted');
    expect(admin).toContain(empty.brief);
    expect(admin).not.toContain('data-testid="lesson-picture"');
  });

  it('treats a blank upload id like an empty slot for learners', () => {
    expect(
      renderPicture({ picture: { ...basePicture, uploadId: '   ' } }, 'en'),
    ).toBe('');
  });
});

describe('senior picture sheets and CLI argument edges', () => {
  it('writes a 1568-pixel WebP sheet with index and safety review lists', async () => {
    const fixture = await writeSheetsFixture();
    try {
      const result = await runPictureSheets({
        out: fixture.out,
        files: [fixture.manifestPath],
        all: false,
        academyRoot: fixture.academy,
      });
      expect(result.sheetCount).toBe(1);
      const sheet = path.join(fixture.out, 'sheet-01.webp');
      const meta = await sharp(sheet).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.width ?? 0).toBeLessThanOrEqual(1568);
      expect(meta.width ?? 0).toBeGreaterThanOrEqual(1536);
      expect(meta.height ?? 0).toBeGreaterThan(3 * 288);
      const index = fs.readFileSync(path.join(fixture.out, 'index.md'), 'utf8');
      expect(index).toContain('sheet-01.webp');
      expect(index).toContain('image:0');
      expect(index).toContain('steps:1:0');
      expect(index).toContain('sheet-lesson');
      const safety = fs.readFileSync(path.join(fixture.out, 'safety.md'), 'utf8');
      expect(safety).toContain('steps:1:0');
      expect(safety).not.toContain('image:0');
    } finally {
      fs.rmSync(fixture.base, { recursive: true, force: true });
    }
  });

  it('parses sheet and import CLI arguments and rejects ambiguous input', () => {
    expect(parseSheetArgs(['--out', 'dist', '--all'])).toEqual({
      out: 'dist',
      files: null,
      all: true,
    });
    expect(
      parseSheetArgs(['--out=dist', '--files', 'a.json,b.json', 'c.json']),
    ).toEqual({ out: 'dist', files: ['a.json', 'b.json', 'c.json'], all: false });
    expect(() => parseSheetArgs(['--out', 'dist'])).toThrow(/--files or --all/);
    expect(() =>
      parseSheetArgs(['--out', 'dist', '--all', '--files', 'a.json']),
    ).toThrow(/either --files or --all/);

    expect(parseImportPicturesArgs(['--admin', 'owner@example.com'])).toEqual({
      adminEmail: 'owner@example.com',
      limit: null,
    });
    expect(
      parseImportPicturesArgs(['--admin=owner@example.com', '--limit=12']),
    ).toEqual({ adminEmail: 'owner@example.com', limit: 12 });
    expect(() => parseImportPicturesArgs(['--admin', ' '])).toThrow();
    expect(() =>
      parseImportPicturesArgs(['--admin', 'owner@example.com', '--limit', '0']),
    ).toThrow();
    expect(() => parseImportPicturesArgs(['--limit', '3'])).toThrow();
  });
});
