import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkAcademyContent } from '@/modules/academy/content-checks';
import type { LessonContent } from '@/modules/academy/types';

const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
const fixtureDirs: string[] = [];

type StepsOrOrderBlock = Extract<
  LessonContent['blocks'][number],
  { type: 'steps' | 'order' }
>;

afterEach(() => {
  for (const dir of fixtureDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function temporaryFixture(prefix: string): string {
  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', prefix));
  fs.cpSync(fixtureRoot, dir, { recursive: true });
  fixtureDirs.push(dir);
  return dir;
}

function lessonFile(dir: string, locale: 'en' | 'ar'): string {
  return path.join(
    dir,
    'lessons',
    'plumbing',
    `fixture-water-awareness.${locale}.json`,
  );
}

function readLesson(dir: string, locale: 'en' | 'ar'): LessonContent {
  return JSON.parse(fs.readFileSync(lessonFile(dir, locale), 'utf8')) as LessonContent;
}

function writeLesson(dir: string, locale: 'en' | 'ar', lesson: LessonContent): void {
  fs.writeFileSync(lessonFile(dir, locale), `${JSON.stringify(lesson, null, 2)}\n`);
}

function editLesson(
  dir: string,
  locale: 'en' | 'ar',
  edit: (lesson: LessonContent) => void,
): void {
  const lesson = readLesson(dir, locale);
  edit(lesson);
  writeLesson(dir, locale, lesson);
}

function orderBlock(lesson: LessonContent): StepsOrOrderBlock {
  const block = lesson.blocks.find(
    (item): item is StepsOrOrderBlock =>
      item.type === 'order' || item.type === 'steps',
  );
  if (!block) throw new Error('Fixture order block is missing.');
  return block;
}

function hasForbiddenWarning(result: ReturnType<typeof checkAcademyContent>): boolean {
  return result.issues.some(
    (issue) =>
      issue.severity === 'warning' &&
      /should not ask for text, numbers, brands or logos/i.test(issue.reason),
  );
}

describe('senior lesson media Arabic forbidden-word edge cases', () => {
  it('does not warn for an Arabic brief describing a digital device', () => {
    const dir = temporaryFixture('senior62-ar-digital-masculine-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لجهاز رقمي صغير مثبت على الحائط مع يد جافة وخلفية بسيطة وإضاءة متساوية.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(false);
  });

  it('warns when an Arabic brief uses the dual form of the word for number', () => {
    const dir = temporaryFixture('senior62-ar-dual-number-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية تحمل رقمين محفورين بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(true);
  });

  it('warns when an Arabic brief uses the dual form of the word for text', () => {
    const dir = temporaryFixture('senior62-ar-dual-text-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية يظهر عليها نصان محفوران بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(true);
  });

  it('warns when an Arabic brief uses the dual form of the word for logo', () => {
    const dir = temporaryFixture('senior62-ar-dual-logo-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لمقبض أنبوب يظهر عليه شعارين مطبوعين بوضوح مع خلفية بسيطة وإضاءة متساوية.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(true);
  });

  it('warns when an Arabic brief uses the dual form of the brand phrase', () => {
    const dir = temporaryFixture('senior62-ar-dual-brand-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لعلبتين معدنتين تظهر عليهما علامتان تجاريتان بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(true);
  });

  it('warns when the Arabic text word has both a preposition and the definite article', () => {
    const dir = temporaryFixture('senior62-ar-prefix-definite-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية يظهر عليها للنص المحفور أثر واضح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(true);
  });

  it('warns when the Arabic plural brand phrase has an attached possessive pronoun', () => {
    const dir = temporaryFixture('senior62-ar-plural-brand-pronoun-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية تظهر علاماتها التجارية بوضوح على السطح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(true);
  });

  it('does not warn for the Arabic word for a mark when it is not the brand phrase', () => {
    const dir = temporaryFixture('senior62-ar-mark-alone-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لعلامة صغيرة على أنبوب نحاسي مع يد جافة وخلفية بسيطة وإضاءة متساوية.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(false);
  });
});

describe('senior lesson media English forbidden-word edge cases', () => {
  it('warns when a combining grapheme joiner splits the English word for text', () => {
    const dir = temporaryFixture('senior62-en-combining-joiner-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u034Fxt clearly visible on the nearby surface.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask.*"text"/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it.each(['labels', 'branding', 'logos', 'numbered'])(
    'warns when an English brief uses the inflected form %s',
    (word) => {
      const dir = temporaryFixture(`senior62-en-inflected-${word}-`);
      editLesson(dir, 'en', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.brief =
          `Close view of a dry hand beside a pipe with ${word} clearly visible on the nearby surface.`;
      });
      const result = checkAcademyContent(dir);
      expect(hasForbiddenWarning(result)).toBe(true);
    },
  );

  it('does not warn when the English word context merely contains text', () => {
    const dir = temporaryFixture('senior62-en-context-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand pointing at a pipe joint in its surrounding context beside a clean fitting.';
    });
    const result = checkAcademyContent(dir);
    expect(hasForbiddenWarning(result)).toBe(false);
  });
});

describe('senior lesson media picture text length edge cases', () => {
  it('rejects a picture brief of 19 emoji characters as shorter than 20 characters', () => {
    const dir = temporaryFixture('senior62-emoji-brief-short-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief = '😀'.repeat(19);
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'error' && /Picture brief.*20-300/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('rejects a picture alt text of 4 emoji characters as shorter than 5 characters', () => {
    const dir = temporaryFixture('senior62-emoji-alt-short-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.alt = '😀'.repeat(4);
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'error' && /Picture alt text.*5-150/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('accepts a picture brief of 151 emoji characters as within 20-300 characters', () => {
    const dir = temporaryFixture('senior62-emoji-brief-valid-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief = '😀'.repeat(151);
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.map((issue) => `${issue.file}: ${issue.reason}`),
    ).toEqual([]);
    expect(result.ok).toBe(true);
  });
});
