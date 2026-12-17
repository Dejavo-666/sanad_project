import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { claimsLite } from '@/lib/claims-lite';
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
  path: string;
  content: LessonContent;
};

type PictureEntry = {
  path: string;
  picture: Picture;
  caption?: string;
  heading?: string;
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

let cachedFiles: LessonFile[] | null = null;

function allLessonFiles(): LessonFile[] {
  if (cachedFiles) return cachedFiles;
  const entries: LessonFile[] = [];
  for (const field of fields) {
    for (const slug of scopedSlugs(field)) {
      for (const locale of ['en', 'ar'] as const) {
        const filePath = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
        const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
        entries.push({
          field,
          slug,
          locale,
          path: filePath,
          content: lessonContentSchema.parse(raw),
        });
      }
    }
  }
  cachedFiles = entries;
  return entries;
}

function label(entry: LessonFile): string {
  return `${entry.field}/${entry.slug}.${entry.locale}.json`;
}

function pictureEntries(content: LessonContent): PictureEntry[] {
  const entries: PictureEntry[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      entries.push({
        path: `blocks[${blockIndex}].picture`,
        picture: block.picture,
        caption: block.caption,
        heading: block.heading,
      });
    } else if (block.type === 'steps' || block.type === 'order') {
      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
        entries.push({
          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
          picture: stepPicture.picture,
        });
      });
    }
  });
  return entries;
}

function lengthInCharacters(text: string): number {
  return Array.from(text.trim()).length;
}

function normalizeText(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\p{Cf}\u00AD]+/gu, '')
    .replace(/\p{M}+/gu, '')
    .toLocaleLowerCase();
}

function arabicTokens(text: string): string[] {
  return normalizeText(text)
    .replace(/\u0640+/gu, '')
    .replace(/ة/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const forbiddenEnglish =
  /(?<![a-z0-9])(?:text|label|logo|brand|number)(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])/i;

const forbiddenArabicStems = new Set([
  'نص',
  'نصا',
  'نصوص',
  'شعار',
  'شعارا',
  'شعارات',
  'رقم',
  'رقما',
  'ارقام',
  'ارقاما',
]);

function hasForbiddenArabicWord(text: string): boolean {
  const words = arabicTokens(text);
  for (let start = 0; start < words.length; start += 1) {
    const first = words[start];
    if (!first) continue;
    if (forbiddenArabicStems.has(first)) return true;
    // Brand phrase: علامة تجارية / علامات تجارية, including attached prefixes.
    const second = words[start + 1];
    const firstHasMark = ['علامه', 'علامات'].some(
      (stem) => first === stem || first.endsWith(stem),
    );
    if (firstHasMark && second) {
      const secondHasTrade = ['تجاريه', 'تجاريتها', 'تجاريهما'].some(
        (stem) => second === stem || second.endsWith(stem),
      );
      if (secondHasTrade) return true;
    }
  }
  return false;
}

function hasForbiddenPictureWord(text: string): boolean {
  return forbiddenEnglish.test(normalizeText(text)) || hasForbiddenArabicWord(text);
}

const numeralPattern = /[\d٠-٩۰-۹]/u;

describe('senior task 65 picture metadata', () => {
  it('keeps every picture brief between 20 and 300 characters', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        const length = lengthInCharacters(pictureEntry.picture.brief);
        expect(
          length,
          `${label(entry)} ${pictureEntry.path} brief: ${pictureEntry.picture.brief}`,
        ).toBeGreaterThanOrEqual(20);
        expect(
          length,
          `${label(entry)} ${pictureEntry.path} brief: ${pictureEntry.picture.brief}`,
        ).toBeLessThanOrEqual(300);
      }
    }
  });

  it('keeps every picture alt text between 5 and 150 characters', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        const length = lengthInCharacters(pictureEntry.picture.alt);
        expect(
          length,
          `${label(entry)} ${pictureEntry.path} alt: ${pictureEntry.picture.alt}`,
        ).toBeGreaterThanOrEqual(5);
        expect(
          length,
          `${label(entry)} ${pictureEntry.path} alt: ${pictureEntry.picture.alt}`,
        ).toBeLessThanOrEqual(150);
      }
    }
  });

  it('writes picture briefs and alt text in the lesson locale', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        for (const [field, value] of [
          ['brief', pictureEntry.picture.brief],
          ['alt', pictureEntry.picture.alt],
        ] as const) {
          const text = `${label(entry)} ${pictureEntry.path} ${field}`;
          if (entry.locale === 'en') {
            expect(/[A-Za-z]/u.test(value), text).toBe(true);
            expect(/[\u0600-\u06FF]/u.test(value), text).toBe(false);
          } else {
            expect(/[\u0600-\u06FF]/u.test(value), text).toBe(true);
          }
        }
      }
    }
  });

  it('writes image block headings and captions in the lesson locale', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        if (pictureEntry.heading === undefined) continue;
        const texts = [pictureEntry.heading, pictureEntry.caption ?? ''];
        for (const value of texts) {
          if (!value.trim()) continue;
          if (entry.locale === 'en') {
            expect(/[A-Za-z]/u.test(value), `${label(entry)} ${value}`).toBe(true);
          } else {
            expect(/[\u0600-\u06FF]/u.test(value), `${label(entry)} ${value}`).toBe(true);
          }
        }
      }
    }
  });

  it('never asks for text, labels, logos, brands, or numbers in a picture brief', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        expect(
          hasForbiddenPictureWord(pictureEntry.picture.brief),
          `${label(entry)} ${pictureEntry.path}: ${pictureEntry.picture.brief}`,
        ).toBe(false);
      }
    }
  });

  it('never puts a digit or Arabic-Indic/Persian numeral in picture briefs or alt text', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        expect(
          numeralPattern.test(pictureEntry.picture.brief),
          `${label(entry)} ${pictureEntry.path} brief: ${pictureEntry.picture.brief}`,
        ).toBe(false);
        expect(
          numeralPattern.test(pictureEntry.picture.alt),
          `${label(entry)} ${pictureEntry.path} alt: ${pictureEntry.picture.alt}`,
        ).toBe(false);
      }
    }
  });

  it('puts no unsupported unit claim in any picture brief, alt text, or caption', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        const texts = [
          pictureEntry.picture.brief,
          pictureEntry.picture.alt,
          pictureEntry.caption ?? '',
        ];
        for (const text of texts) {
          expect(
            claimsLite(text),
            `${label(entry)} ${pictureEntry.path}: ${text}`,
          ).toEqual([]);
        }
      }
    }
  });

  it('states a viewpoint or illustration type in every picture brief', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        const brief = pictureEntry.picture.brief;
        if (entry.locale === 'en') {
          expect(
            /\b(?:view|cutaway)\b/i.test(brief),
            `${label(entry)} ${pictureEntry.path}: ${brief}`,
          ).toBe(true);
        } else {
          expect(
            /(?:لقطة|منظر|رسم)/u.test(brief),
            `${label(entry)} ${pictureEntry.path}: ${brief}`,
          ).toBe(true);
        }
      }
    }
  });

  it('does not use full-width look-alike characters in picture metadata', () => {
    for (const entry of allLessonFiles()) {
      for (const pictureEntry of pictureEntries(entry.content)) {
        for (const text of [
          pictureEntry.picture.brief,
          pictureEntry.picture.alt,
          pictureEntry.caption ?? '',
        ]) {
          expect(
            /[\uFF01-\uFF5E]/u.test(text),
            `${label(entry)} ${pictureEntry.path}: ${text}`,
          ).toBe(false);
        }
      }
    }
  });
});
