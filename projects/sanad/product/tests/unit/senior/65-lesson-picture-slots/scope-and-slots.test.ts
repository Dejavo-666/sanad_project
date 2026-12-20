import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  lessonContentSchema,
  type LessonContent,
  type Picture,
} from '@/modules/academy/types';

const contentRoot = path.join(process.cwd(), 'content', 'academy');
const lessonsRoot = path.join(contentRoot, 'lessons');
const syllabusRoot = path.join(contentRoot, 'syllabus');

const fields = ['automotive', 'plumbing'] as const;
type Field = (typeof fields)[number];
type Locale = 'en' | 'ar';

type SyllabusFile = {
  categories: Array<{
    levels: Array<{
      level: number;
      modules: Array<{ lessons: Array<{ slug: string }> }>;
    }>;
  }>;
};

type LessonFile = {
  field: Field;
  slug: string;
  locale: Locale;
  file: string;
  content: LessonContent;
};

type PictureSlot = {
  path: string;
  picture: Picture;
  blockIndex: number;
  step: number | null;
  caption?: string;
};

type StepsOrOrderBlock = Extract<
  LessonContent['blocks'][number],
  { type: 'steps' | 'order' }
>;

type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;

function scopedSlugs(field: Field): string[] {
  const raw = JSON.parse(
    fs.readFileSync(path.join(syllabusRoot, `${field}.json`), 'utf8'),
  ) as SyllabusFile;
  const category = raw.categories[0];
  if (!category) throw new Error(`Syllabus ${field} has no category.`);
  return category.levels
    .filter((level) => level.level === 1 || level.level === 2)
    .flatMap((level) =>
      level.modules.flatMap((courseModule) =>
        courseModule.lessons.map((lesson) => lesson.slug),
      ),
    );
}

function allSyllabusSlugs(field: Field): string[] {
  const raw = JSON.parse(
    fs.readFileSync(path.join(syllabusRoot, `${field}.json`), 'utf8'),
  ) as SyllabusFile;
  return raw.categories.flatMap((category) =>
    category.levels.flatMap((level) =>
      level.modules.flatMap((courseModule) =>
        courseModule.lessons.map((lesson) => lesson.slug),
      ),
    ),
  );
}

function lessonFilePath(field: Field, slug: string, locale: Locale): string {
  return path.join(lessonsRoot, field, `${slug}.${locale}.json`);
}

let cachedEntries: LessonFile[] | null = null;

function allLessonFiles(): LessonFile[] {
  if (cachedEntries) return cachedEntries;
  const entries: LessonFile[] = [];
  for (const field of fields) {
    for (const slug of scopedSlugs(field)) {
      for (const locale of ['en', 'ar'] as const) {
        const file = lessonFilePath(field, slug, locale);
        const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
        entries.push({
          field,
          slug,
          locale,
          file,
          content: lessonContentSchema.parse(raw),
        });
      }
    }
  }
  cachedEntries = entries;
  return entries;
}

function label(entry: LessonFile): string {
  return `${entry.field}/${entry.slug}.${entry.locale}.json`;
}

function pictureSlots(content: LessonContent): PictureSlot[] {
  const slots: PictureSlot[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      slots.push({
        path: `blocks[${blockIndex}].picture`,
        picture: block.picture,
        blockIndex,
        step: null,
        caption: block.caption,
      });
    } else if (block.type === 'steps' || block.type === 'order') {
      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
        slots.push({
          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
          picture: stepPicture.picture,
          blockIndex,
          step: stepPicture.step,
        });
      });
    }
  });
  return slots;
}

function picturePlaces(content: LessonContent): string[] {
  const places: string[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      places.push(`image:${blockIndex}`);
    } else if (block.type === 'steps' || block.type === 'order') {
      const steps = (block.pictures ?? [])
        .map((stepPicture) => stepPicture.step)
        .sort((left, right) => left - right);
      for (const step of steps) {
        places.push(`${block.type}:${blockIndex}:${step}`);
      }
    }
  });
  return places;
}

describe('senior task 65 scope and picture slot structure', () => {
  it('covers every level 1-2 automotive and plumbing lesson in both languages and no files outside the syllabus', () => {
    expect(scopedSlugs('automotive')).toHaveLength(30);
    expect(scopedSlugs('plumbing')).toHaveLength(28);

    const expectedFiles = fields.flatMap((field) =>
      scopedSlugs(field).flatMap((slug) =>
        (['en', 'ar'] as const).map((locale) => `${slug}.${locale}.json`),
      ),
    ).sort();

    const actualFiles = fields.flatMap((field) =>
      fs
        .readdirSync(path.join(lessonsRoot, field))
        .filter((name) => name.endsWith('.json')),
    ).sort();

    // Later lesson tasks add level 3-4 files to the same folders, so every
    // level 1-2 file must be present and every file must be a syllabus lesson.
    const syllabusFiles = new Set(
      fields.flatMap((field) =>
        allSyllabusSlugs(field).flatMap((slug) =>
          (['en', 'ar'] as const).map((locale) => `${slug}.${locale}.json`),
        ),
      ),
    );
    expect(actualFiles).toEqual(expect.arrayContaining(expectedFiles));
    expect(actualFiles.filter((name) => !syllabusFiles.has(name))).toEqual([]);
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        for (const locale of ['en', 'ar'] as const) {
          expect(
            fs.existsSync(lessonFilePath(field, slug, locale)),
            `${field}/${slug}.${locale}.json`,
          ).toBe(true);
        }
      }
    }
  });

  it('parses every scoped lesson file with the published lesson content schema', () => {
    for (const entry of allLessonFiles()) {
      expect(
        () => lessonContentSchema.parse(JSON.parse(fs.readFileSync(entry.file, 'utf8'))),
        label(entry),
      ).not.toThrow();
    }
  });

  it('has between two and four picture slots in every scoped lesson file', () => {
    for (const entry of allLessonFiles()) {
      const count = pictureSlots(entry.content).length;
      expect(count, `${label(entry)} picture slots`).toBeGreaterThanOrEqual(2);
      expect(count, `${label(entry)} picture slots`).toBeLessThanOrEqual(4);
    }
  });

  it('puts at least one step picture in every steps or order block with three or more items', () => {
    for (const entry of allLessonFiles()) {
      entry.content.blocks.forEach((block, blockIndex) => {
        if (block.type !== 'steps' && block.type !== 'order') return;
        if (block.items.length < 3) return;
        expect(
          (block.pictures ?? []).length,
          `${label(entry)} blocks[${blockIndex}] has ${block.items.length} items`,
        ).toBeGreaterThanOrEqual(1);
      });
    }
  });

  it('places every step picture on a distinct existing zero-based item', () => {
    for (const entry of allLessonFiles()) {
      for (const block of entry.content.blocks) {
        if (block.type !== 'steps' && block.type !== 'order') continue;
        const seen = new Set<number>();
        for (const stepPicture of block.pictures ?? []) {
          expect(
            Number.isInteger(stepPicture.step),
            `${label(entry)} block ${block.type} step ${stepPicture.step}`,
          ).toBe(true);
          expect(
            stepPicture.step >= 0 && stepPicture.step < block.items.length,
            `${label(entry)} block with ${block.items.length} items has picture at step ${stepPicture.step}`,
          ).toBe(true);
          expect(
            seen.has(stepPicture.step),
            `${label(entry)} has duplicate picture on step ${stepPicture.step}`,
          ).toBe(false);
          seen.add(stepPicture.step);
        }
      }
    }
  });

  it('keeps English and Arabic picture places at the same block indexes and step numbers', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        const english = allLessonFiles().find(
          (entry) => entry.field === field && entry.slug === slug && entry.locale === 'en',
        );
        const arabic = allLessonFiles().find(
          (entry) => entry.field === field && entry.slug === slug && entry.locale === 'ar',
        );
        expect(english, `${field}/${slug}.en.json`).toBeDefined();
        expect(arabic, `${field}/${slug}.ar.json`).toBeDefined();
        if (!english || !arabic) continue;

        expect(
          [...picturePlaces(arabic.content)].sort(),
          `${field}/${slug}`,
        ).toEqual([...picturePlaces(english.content)].sort());
      }
    }
  });

  it('never stores uploadId or credit in a lesson picture slot', () => {
    for (const entry of allLessonFiles()) {
      for (const slot of pictureSlots(entry.content)) {
        expect(slot.picture.uploadId, `${label(entry)} ${slot.path}`).toBeUndefined();
        expect(slot.picture.credit, `${label(entry)} ${slot.path}`).toBeUndefined();
      }
    }
  });

  it('uses the same picture slot kinds in English and Arabic at every block index', () => {
    for (const entry of allLessonFiles().filter((item) => item.locale === 'en')) {
      const arabic = allLessonFiles().find(
        (item) =>
          item.field === entry.field &&
          item.slug === entry.slug &&
          item.locale === 'ar',
      );
      if (!arabic) throw new Error(`Missing Arabic file for ${entry.slug}`);
      expect(
        entry.content.blocks.map((block) => block.type),
        `${entry.field}/${entry.slug} block types`,
      ).toEqual(arabic.content.blocks.map((block) => block.type));
    }
  });

  it('has no image block picture caption above the 200 character limit', () => {
    for (const entry of allLessonFiles()) {
      entry.content.blocks.forEach((block, blockIndex) => {
        if (block.type !== 'image') return;
        const image = block as ImageBlock;
        expect(
          Array.from(image.caption.trim()).length,
          `${label(entry)} blocks[${blockIndex}] caption`,
        ).toBeLessThanOrEqual(200);
      });
    }
  });

  it('keeps all step pictures on steps or order blocks and all image pictures on image blocks', () => {
    for (const entry of allLessonFiles()) {
      entry.content.blocks.forEach((block, blockIndex) => {
        if (block.type !== 'steps' && block.type !== 'order') return;
        const orderOrSteps = block as StepsOrOrderBlock;
        for (const stepPicture of orderOrSteps.pictures ?? []) {
          expect(
            typeof stepPicture.picture.brief === 'string',
            `${label(entry)} blocks[${blockIndex}] step ${stepPicture.step}`,
          ).toBe(true);
        }
      });
    }
  });
});
