import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  lessonContentSchema,
  type LessonContent,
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

function lessonFile(field: Field, slug: string, locale: Locale): string {
  return path.join(lessonsRoot, field, `${slug}.${locale}.json`);
}

function readRaw(field: Field, slug: string, locale: Locale): unknown {
  return JSON.parse(fs.readFileSync(lessonFile(field, slug, locale), 'utf8'));
}

function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
  return lessonContentSchema.parse(readRaw(field, slug, locale));
}

function findLocalizedKeys(
  value: unknown,
  pathParts: string[] = [],
  hits: string[] = [],
): string[] {
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      findLocalizedKeys(item, [...pathParts, String(index)], hits),
    );
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'uploadId' || key === 'credit') {
        hits.push(`${pathParts.join('.') || '(root)'}.${key}`);
      }
      findLocalizedKeys(item, [...pathParts, key], hits);
    }
  }
  return hits;
}

describe('fresh task 65 objective mapping and picture metadata scope', () => {
  it('keeps every objective mapped to an existing non-picture teaching block in both languages', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        for (const locale of ['en', 'ar'] as const) {
          const content = readLesson(field, slug, locale);
          content.objectiveBlocks.forEach((blockIndex, objectiveIndex) => {
            const label = `${field}/${slug} ${locale} objective ${objectiveIndex + 1}`;
            const block = content.blocks[blockIndex];
            expect(block, `${label} -> block ${blockIndex}`).toBeDefined();
            if (!block) return;
            expect(
              block.type,
              `${label} must not point at a picture-only image block`,
            ).not.toBe('image');
          });
        }
      }
    }
  });

  it('maps each objective to the same block index and block type in English and Arabic', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        const english = readLesson(field, slug, 'en');
        const arabic = readLesson(field, slug, 'ar');
        expect(
          arabic.objectiveBlocks,
          `${field}/${slug} objectiveBlocks`,
        ).toEqual(english.objectiveBlocks);
        for (const index of english.objectiveBlocks) {
          expect(
            arabic.blocks[index]?.type,
            `${field}/${slug} objective block ${index} type`,
          ).toBe(english.blocks[index]?.type);
        }
      }
    }
  });

  it('writes no uploadId or credit key anywhere in the scoped lesson files', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        for (const locale of ['en', 'ar'] as const) {
          const hits = findLocalizedKeys(readRaw(field, slug, locale));
          expect(hits, `${field}/${slug}.${locale}.json`).toEqual([]);
        }
      }
    }
  });

  it('keeps every picture slot on a real block index with a non-empty brief and alt', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        for (const locale of ['en', 'ar'] as const) {
          const content = readLesson(field, slug, locale);
          content.blocks.forEach((block, blockIndex) => {
            const label = `${field}/${slug}.${locale}.json blocks[${blockIndex}]`;
            if (block.type === 'image') {
              expect(block.picture.brief.trim().length, `${label} brief`).toBeGreaterThan(0);
              expect(block.picture.alt.trim().length, `${label} alt`).toBeGreaterThan(0);
              return;
            }
            if (block.type !== 'steps' && block.type !== 'order') return;
            for (const entry of block.pictures ?? []) {
              expect(
                Number.isInteger(entry.step),
                `${label} step ${entry.step}`,
              ).toBe(true);
              expect(
                entry.step >= 0 && entry.step < block.items.length,
                `${label} step ${entry.step} with ${block.items.length} items`,
              ).toBe(true);
              expect(
                entry.picture.brief.trim().length,
                `${label} step ${entry.step} brief`,
              ).toBeGreaterThan(0);
              expect(
                entry.picture.alt.trim().length,
                `${label} step ${entry.step} alt`,
              ).toBeGreaterThan(0);
            }
          });
        }
      }
    }
  });
});
