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

type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;

type Slot = {
  key: string;
  picture: Picture;
  heading?: string;
  caption?: string;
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

function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
  const file = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
  return lessonContentSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
}

function slots(content: LessonContent): Slot[] {
  const output: Slot[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      output.push({
        key: `image:${blockIndex}`,
        picture: block.picture,
        heading: block.heading,
        caption: block.caption,
      });
    } else if (block.type === 'steps' || block.type === 'order') {
      (block.pictures ?? []).forEach((entry) => {
        output.push({
          key: `${block.type}:${blockIndex}:${entry.step}`,
          picture: entry.picture,
        });
      });
    }
  });
  return output;
}

describe('fresh task 65 bilingual picture parity', () => {
  it('uses the same glove and eye-protection signals in both language briefs for every picture', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        const english = readLesson(field, slug, 'en');
        const arabic = readLesson(field, slug, 'ar');
        const englishSlots = new Map(slots(english).map((slot) => [slot.key, slot]));
        const arabicSlots = new Map(slots(arabic).map((slot) => [slot.key, slot]));

        for (const [key, enSlot] of englishSlots) {
          const arSlot = arabicSlots.get(key);
          expect(arSlot, `${field}/${slug} ${key}`).toBeDefined();
          if (!arSlot) continue;
          const en = enSlot.picture.brief;
          const ar = arSlot.picture.brief;

          expect(
            /قفاز/u.test(ar),
            `${field}/${slug} ${key}: English gloves=${/glov/i.test(en)}, Arabic brief=${ar}`,
          ).toBe(/glov/i.test(en));
          expect(
            /نظار/u.test(ar),
            `${field}/${slug} ${key}: English eye protection=${/safety glasses|eye protection|goggles/i.test(en)}, Arabic brief=${ar}`,
          ).toBe(/safety glasses|eye protection|goggles/i.test(en));
        }
      }
    }
  });

  it('writes every picture brief and alt text in Arabic only, with no Latin words', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        for (const slot of slots(readLesson(field, slug, 'ar'))) {
          const label = `${field}/${slug} ${slot.key}`;
          expect(/[A-Za-z]/.test(slot.picture.brief), `${label} brief: ${slot.picture.brief}`).toBe(false);
          expect(/[A-Za-z]/.test(slot.picture.alt), `${label} alt: ${slot.picture.alt}`).toBe(false);
        }
      }
    }
  });

  it('gives every image block a non-empty localized heading and caption in both languages', () => {
    for (const field of fields) {
      for (const slug of scopedSlugs(field)) {
        for (const locale of ['en', 'ar'] as const) {
          const content = readLesson(field, slug, locale);
          content.blocks.forEach((block, blockIndex) => {
            if (block.type !== 'image') return;
            const image = block as ImageBlock;
            const label = `${field}/${slug} ${locale} blocks[${blockIndex}]`;
            expect(image.heading.trim().length, `${label} heading`).toBeGreaterThan(0);
            expect(image.caption.trim().length, `${label} caption`).toBeGreaterThan(0);
            expect(
              Array.from(image.caption.trim()).length,
              `${label} caption`,
            ).toBeLessThanOrEqual(200);
            if (locale === 'en') {
              expect(/[A-Za-z]/u.test(image.heading), `${label} heading: ${image.heading}`).toBe(true);
              expect(/[A-Za-z]/u.test(image.caption), `${label} caption: ${image.caption}`).toBe(true);
            } else {
              expect(/[\u0600-\u06FF]/u.test(image.heading), `${label} heading: ${image.heading}`).toBe(true);
              expect(/[\u0600-\u06FF]/u.test(image.caption), `${label} caption: ${image.caption}`).toBe(true);
              expect(/[A-Za-z]/.test(image.caption), `${label} caption: ${image.caption}`).toBe(false);
            }
          });
        }
      }
    }
  });
});
