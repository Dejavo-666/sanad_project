import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  checkAcademyContent,
  countLessonWords,
} from '@/modules/academy/content-checks';
import type { LessonContent, Picture } from '@/modules/academy/types';

const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
const fixtureDirs: string[] = [];

type StepsOrOrderBlock = Extract<
  LessonContent['blocks'][number],
  { type: 'steps' | 'order' }
>;
type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;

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

function writeLesson(
  dir: string,
  locale: 'en' | 'ar',
  lesson: LessonContent,
): void {
  fs.writeFileSync(
    lessonFile(dir, locale),
    `${JSON.stringify(lesson, null, 2)}\n`,
  );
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

function editBoth(
  dir: string,
  edit: (lesson: LessonContent, locale: 'en' | 'ar') => void,
): void {
  for (const locale of ['en', 'ar'] as const) {
    editLesson(dir, locale, (lesson) => edit(lesson, locale));
  }
}

function orderBlock(lesson: LessonContent): StepsOrOrderBlock {
  const block = lesson.blocks.find(
    (item): item is StepsOrOrderBlock =>
      item.type === 'order' || item.type === 'steps',
  );
  if (!block) throw new Error('Fixture order block is missing.');
  return block;
}

function imageBlock(lesson: LessonContent): ImageBlock {
  const block = lesson.blocks.find(
    (item): item is ImageBlock => item.type === 'image',
  );
  if (!block) throw new Error('Fixture image block is missing.');
  return block;
}

function extraImageBlock(
  picture: Partial<Picture> = {},
  caption = '',
): ImageBlock {
  return {
    type: 'image',
    heading: 'Extra picture',
    picture: {
      brief: 'Close view of a hand turning a small valve beside a pipe.',
      alt: 'Hand turning a small valve.',
      ...picture,
    },
    caption,
  };
}

describe('senior lesson media content checks', () => {
  it('rejects an uploadId on an image block in a lesson file, requires credit with allowUploads, and allows it with credit', () => {
    const dir = temporaryFixture('senior62-image-upload-');
    editBoth(dir, (lesson) => {
      lesson.blocks.push(extraImageBlock({ uploadId: 'lesson-image-upload' }));
    });

    const lessonFileResult = checkAcademyContent(dir);
    expect(lessonFileResult.ok).toBe(false);
    expect(
      lessonFileResult.issues.some(
        (issue) =>
          issue.severity === 'error' &&
          /uploadId/i.test(issue.reason) &&
          /blocks\[/.test(issue.reason),
      ),
    ).toBe(true);

    const withoutCredit = checkAcademyContent(dir, { allowUploads: true });
    expect(withoutCredit.ok).toBe(false);
    expect(
      withoutCredit.issues.some(
        (issue) =>
          issue.severity === 'error' && /must include credit/i.test(issue.reason),
      ),
    ).toBe(true);

    editBoth(dir, (lesson) => {
      imageBlock(lesson).picture.credit = 'photo';
    });
    const allowed = checkAcademyContent(dir, { allowUploads: true });
    expect(allowed.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
    expect(allowed.ok).toBe(true);
  });

  it('accepts exactly two or six pictures in all', () => {
    const two = temporaryFixture('senior62-pictures-two-');
    expect(checkAcademyContent(two).issues).toEqual([]);

    const six = temporaryFixture('senior62-pictures-six-');
    editBoth(six, (lesson) => {
      for (let index = 0; index < 4; index += 1) {
        lesson.blocks.push(extraImageBlock());
      }
    });
    const result = checkAcademyContent(six);
    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('rejects one picture or seven pictures in a lesson', () => {
    const one = temporaryFixture('senior62-pictures-one-');
    editBoth(one, (lesson) => {
      orderBlock(lesson).pictures = [orderBlock(lesson).pictures![0]!];
    });
    const oneResult = checkAcademyContent(one);
    expect(oneResult.ok).toBe(false);
    expect(
      oneResult.issues.some(
        (issue) => /2-6 pictures.*found 1/i.test(issue.reason),
      ),
    ).toBe(true);

    const seven = temporaryFixture('senior62-pictures-seven-');
    editBoth(seven, (lesson) => {
      for (let index = 0; index < 5; index += 1) {
        lesson.blocks.push(extraImageBlock());
      }
    });
    const sevenResult = checkAcademyContent(seven);
    expect(sevenResult.ok).toBe(false);
    expect(
      sevenResult.issues.some(
        (issue) => /2-6 pictures.*found 7/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('rejects a picture slot on the item after the last step but accepts a picture on the last item', () => {
    const dir = temporaryFixture('senior62-step-boundary-');
    const baseline = checkAcademyContent(dir);
    expect(baseline.ok).toBe(true);

    editBoth(dir, (lesson) => {
      const block = orderBlock(lesson);
      const picture = block.pictures![1]!;
      picture.step = block.items.length - 1;
    });
    const atLastItem = checkAcademyContent(dir);
    expect(atLastItem.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
    expect(atLastItem.ok).toBe(true);

    editBoth(dir, (lesson) => {
      const block = orderBlock(lesson);
      block.pictures![1]!.step = block.items.length;
    });
    const pastLastItem = checkAcademyContent(dir);
    expect(pastLastItem.ok).toBe(false);
    expect(
      pastLastItem.issues.some((issue) => /points to a missing item/i.test(issue.reason)),
    ).toBe(true);
  });

  it('rejects a fractional or negative picture step', () => {
    const fractional = temporaryFixture('senior62-step-fraction-');
    editBoth(fractional, (lesson) => {
      orderBlock(lesson).pictures![0]!.step = 1.5;
    });
    expect(checkAcademyContent(fractional).ok).toBe(false);

    const negative = temporaryFixture('senior62-step-negative-');
    editBoth(negative, (lesson) => {
      orderBlock(lesson).pictures![0]!.step = -1;
    });
    expect(checkAcademyContent(negative).ok).toBe(false);
  });

  it('rejects two pictures on the same step', () => {
    const dir = temporaryFixture('senior62-step-duplicate-');
    editBoth(dir, (lesson) => {
      orderBlock(lesson).pictures![1]!.step = 0;
    });
    const result = checkAcademyContent(dir);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((issue) => /at most one picture/i.test(issue.reason)),
    ).toBe(true);
  });

  it('rejects different step picture places in English and Arabic but accepts the same places in another order', () => {
    const different = temporaryFixture('senior62-places-different-');
    editLesson(different, 'ar', (lesson) => {
      orderBlock(lesson).pictures![1]!.step = 1;
    });
    const differentResult = checkAcademyContent(different);
    expect(differentResult.ok).toBe(false);
    expect(
      differentResult.issues.some((issue) => /picture places differ/i.test(issue.reason)),
    ).toBe(true);

    const reordered = temporaryFixture('senior62-places-reordered-');
    editLesson(reordered, 'ar', (lesson) => {
      const block = orderBlock(lesson);
      block.pictures = [...block.pictures!].reverse();
    });
    const reorderedResult = checkAcademyContent(reordered);
    expect(
      reorderedResult.issues.map((issue) => `${issue.file}: ${issue.reason}`),
    ).toEqual([]);
    expect(reorderedResult.ok).toBe(true);
  });

  it('enforces a 20-300 character brief', () => {
    const dir = temporaryFixture('senior62-brief-length-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief = 'x'.repeat(19);
    });
    expect(
      checkAcademyContent(dir).issues.some(
        (issue) => /Picture brief.*20-300/i.test(issue.reason),
      ),
    ).toBe(true);

    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief = 'x'.repeat(301);
    });
    expect(
      checkAcademyContent(dir).issues.some(
        (issue) => /Picture brief.*20-300/i.test(issue.reason),
      ),
    ).toBe(true);

    for (const length of [20, 300]) {
      editLesson(dir, 'en', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.brief = 'x'.repeat(length);
      });
      const valid = checkAcademyContent(dir);
      expect(valid.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
      expect(valid.ok).toBe(true);
    }
  });

  it('enforces a 5-150 character alt text', () => {
    const dir = temporaryFixture('senior62-alt-length-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.alt = 'x'.repeat(4);
    });
    expect(
      checkAcademyContent(dir).issues.some(
        (issue) => /Picture alt text.*5-150/i.test(issue.reason),
      ),
    ).toBe(true);

    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.alt = 'x'.repeat(151);
    });
    expect(
      checkAcademyContent(dir).issues.some(
        (issue) => /Picture alt text.*5-150/i.test(issue.reason),
      ),
    ).toBe(true);

    for (const length of [5, 150]) {
      editLesson(dir, 'en', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.alt = 'x'.repeat(length);
      });
      const valid = checkAcademyContent(dir);
      expect(valid.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
      expect(valid.ok).toBe(true);
    }
  });

  it('enforces a 0-200 character image caption', () => {
    const dir = temporaryFixture('senior62-caption-length-');
    editBoth(dir, (lesson) => {
      lesson.blocks.push(extraImageBlock({}, 'x'.repeat(201)));
    });
    expect(
      checkAcademyContent(dir).issues.some(
        (issue) => /Image caption.*0-200/i.test(issue.reason),
      ),
    ).toBe(true);

    editBoth(dir, (lesson) => {
      imageBlock(lesson).caption = 'x'.repeat(200);
    });
    const valid = checkAcademyContent(dir);
    expect(valid.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
    expect(valid.ok).toBe(true);
  });

  it.each(['text', 'label', 'logo', 'brand', 'number'])(
    'warns when an English brief asks for %s',
    (word) => {
      const dir = temporaryFixture(`senior62-forbidden-en-${word}-`);
      editLesson(dir, 'en', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.brief =
          `Close view of a dry hand beside a pipe with ${word} clearly visible on the nearby surface.`;
      });
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(true);
      expect(
        result.issues.some(
          (issue) =>
            issue.severity === 'warning' &&
            new RegExp(`should not ask.*"${word}"`, 'i').test(issue.reason),
        ),
      ).toBe(true);
    },
  );

  it.each(['شعار', 'علامة تجارية', 'رقم'])(
    'warns when an Arabic brief asks for %s',
    (word) => {
      const dir = temporaryFixture(`senior62-forbidden-ar-${word}-`);
      editLesson(dir, 'ar', (lesson) => {
        orderBlock(lesson).pictures![0]!.picture.brief =
          `لقطة قريبة لمحبس نحاسي على أنبوب مع ${word} واضح على المقبض، واليدان جافتان وإضاءة متساوية.`;
      });
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(true);
      expect(
        result.issues.some(
          (issue) =>
            issue.severity === 'warning' &&
            /should not ask for text, numbers, brands or logos/i.test(issue.reason),
        ),
      ).toBe(true);
    },
  );

  it('warns when an Arabic brief asks for the text with the definite article', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-definite-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية يظهر عليها النص المحفور بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns for a steps block with three items and no picture, but not for two items or when a picture is present', () => {
    const two = temporaryFixture('senior62-steps-two-');
    editBoth(two, (lesson) => {
      lesson.blocks.push({
        type: 'steps',
        heading: 'Two steps',
        items: ['First item', 'Second item'],
      });
    });
    const twoResult = checkAcademyContent(two);
    expect(twoResult.ok).toBe(true);
    expect(
      twoResult.issues.some((issue) => /should include at least one step picture/i.test(issue.reason)),
    ).toBe(false);

    const three = temporaryFixture('senior62-steps-three-');
    editBoth(three, (lesson) => {
      lesson.blocks.push({
        type: 'steps',
        heading: 'Three steps',
        items: ['First item', 'Second item', 'Third item'],
      });
    });
    const threeResult = checkAcademyContent(three);
    expect(threeResult.ok).toBe(true);
    expect(
      threeResult.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should include at least one step picture/i.test(issue.reason),
      ),
    ).toBe(true);

    const withPicture = temporaryFixture('senior62-steps-pictured-');
    editBoth(withPicture, (lesson) => {
      lesson.blocks.push({
        type: 'steps',
        heading: 'Pictured steps',
        items: ['First item', 'Second item', 'Third item'],
        pictures: [
          {
            step: 0,
            picture: {
              brief: 'Close view of a dry hand pointing at the first visible step beside a pipe.',
              alt: 'Hand pointing at the first step.',
            },
          },
        ],
      });
    });
    const withPictureResult = checkAcademyContent(withPicture);
    expect(withPictureResult.ok).toBe(true);
    expect(
      withPictureResult.issues.some((issue) => /should include at least one step picture/i.test(issue.reason)),
    ).toBe(false);
  });

  it.each(['brief', 'alt', 'caption'] as const)(
    'runs the claim scan on picture %s',
    (field) => {
      const dir = temporaryFixture(`senior62-claim-${field}-`);
      if (field === 'brief') {
        editLesson(dir, 'en', (lesson) => {
          orderBlock(lesson).pictures![0]!.picture.brief =
            'Close view of a valve tightened to 45 Nm with a dry hand beside the pipe.';
        });
      } else if (field === 'alt') {
        editLesson(dir, 'en', (lesson) => {
          orderBlock(lesson).pictures![0]!.picture.alt = 'Valve tightened to 45 Nm.';
        });
      } else {
        editBoth(dir, (lesson) => {
          lesson.blocks.push(
            extraImageBlock({}, 'Valve tightened to 45 Nm.'),
          );
        });
      }
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(false);
      expect(
        result.issues.some(
          (issue) =>
            issue.severity === 'error' &&
            /Unsupported numeric claim/.test(issue.reason) &&
            /45 Nm/.test(issue.reason) &&
            new RegExp(field).test(issue.reason),
        ),
      ).toBe(true);
    },
  );

  it('runs the claim scan on an Arabic brief with Arabic-Indic digits', () => {
    const dir = temporaryFixture('senior62-claim-ar-brief-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لصمام مضبوط على ٤٥ نيوتن متر مع يد جافة بجانب الأنبوب.';
    });
    const result = checkAcademyContent(dir);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'error' &&
          /Unsupported numeric claim/.test(issue.reason) &&
          /brief/.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('rejects a video block uploadId in a lesson file', () => {
    const dir = temporaryFixture('senior62-video-upload-');
    editBoth(dir, (lesson) => {
      lesson.blocks.push({
        type: 'video',
        uploadId: 'lesson-video-upload',
        caption: 'Watch the valve check.',
      });
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'error' &&
          /uploadId/i.test(issue.reason) &&
          /video/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('does not count a picture brief as learner-visible lesson words', () => {
    const lesson = readLesson(fixtureRoot, 'en');
    const before = countLessonWords(lesson);
    orderBlock(lesson).pictures![0]!.picture.brief +=
      ` ${'extra '.repeat(15).trim()}`;
    expect(countLessonWords(lesson)).toBe(before);
  });

  it('does not count a picture credit as a lesson word', () => {
    const lesson = readLesson(fixtureRoot, 'en');
    const before = countLessonWords(lesson);
    orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
    expect(countLessonWords(lesson)).toBe(before);
  });

  it.each([
    ['wa', 'والنص'],
    ['bi', 'بالنص'],
  ])('warns when an Arabic brief uses the definite text word with the %s prefix', (label, prefixed) => {
    const dir = temporaryFixture(`senior62-forbidden-ar-prefix-${label}-`);
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        `لقطة قريبة للوحة معدنية يظهر عليها ${prefixed} المحفور بوضوح مع إضاءة جانبية هادئة.`;
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it.each([
    [
      'text',
      'لقطة قريبة للوحة معدنية يظهر نصه المحفور بوضوح مع إضاءة جانبية هادئة.',
    ],
    [
      'number',
      'لقطة قريبة للوحة نحاسية يظهر رقمه المحفور على السطح مع إضاءة متساوية ويد جافة.',
    ],
    [
      'logo',
      'لقطة قريبة لمقبض أنبوب يظهر شعاره المطبوع بوضوح مع خلفية بسيطة وإضاءة متساوية.',
    ],
  ])('warns when an Arabic brief has the word for %s with an attached pronoun suffix', (label, brief) => {
    const dir = temporaryFixture(`senior62-forbidden-ar-suffix-${label}-`);
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief = brief;
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when an Arabic brief writes the brand phrase with haa instead of taa marbuta', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-haa-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية تظهر العلامه التجاريه بوضوح على السطح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when an English brief writes the word text with full-width letters', () => {
    const dir = temporaryFixture('senior62-forbidden-en-fullwidth-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with ｔｅｘｔ clearly visible on the nearby surface.';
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

  it('warns when a zero-width space splits the English word text in a brief', () => {
    const dir = temporaryFixture('senior62-forbidden-en-zwsp-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u200Bxt clearly visible on the nearby surface.';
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

  it('warns when Arabic diacritics and tatweel are written inside the word for text', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-marks-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية يظهر عليها النَّـص المحفور بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('allows a video block uploadId when allowUploads is true', () => {
    const dir = temporaryFixture('senior62-video-db-');
    editBoth(dir, (lesson) => {
      lesson.blocks.push({
        type: 'video',
        uploadId: 'database-lesson-video',
        caption: 'Watch the valve check.',
      });
    });
    const result = checkAcademyContent(dir, { allowUploads: true });
    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('warns when an English brief splits the word text with a right-to-left mark', () => {
    const dir = temporaryFixture('senior62-forbidden-en-rlm-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u200Fxt clearly visible on the nearby surface.';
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

  it('warns when an English brief splits the word text with a left-to-right mark', () => {
    const dir = temporaryFixture('senior62-forbidden-en-lrm-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u200Ext clearly visible on the nearby surface.';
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

  it('warns when an English brief splits the word text with a bidi isolate', () => {
    const dir = temporaryFixture('senior62-forbidden-en-isolate-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u2066xt clearly visible on the nearby surface.';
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

  it('warns when an Arabic brief splits the word for text with a right-to-left mark', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-rlm-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية يظهر عليها ن\u200Fص محفور بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when an Arabic brief splits the word for number with a left-to-right mark', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-lrm-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة نحاسية يظهر ر\u200Eقم محفور على السطح مع إضاءة متساوية ويد جافة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when an Arabic brief has the brand phrase with an attached possessive pronoun', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-brand-pronoun-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية تظهر علامتها التجارية بوضوح على السطح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when an Arabic brief uses the accusative plural of the word for text', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-plural-accusative-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية يظهر عليها نصوصًا محفورة بوضوح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('does not warn for an Arabic brief about a digital screen', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-digital-false-positive-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لشاشة الجهاز الرقمية أثناء القياس مع يد جافة وخلفية بسيطة وإضاءة متساوية.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(false);
  });

  it('warns when an Arabic brief has the plural word for text with an attached pronoun', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-plural-pronoun-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة للوحة معدنية تظهر نصوصها المحفورة بوضوح على السطح مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when a zero-width space splits an Arabic brief word for logo', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-zwsp-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة لمقبض أنبوب يظهر ش\u200Bعاره المطبوع بوضوح مع خلفية بسيطة وإضاءة متساوية.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('warns when a soft hyphen splits the English word text in a brief', () => {
    const dir = temporaryFixture('senior62-forbidden-en-soft-hyphen-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u00ADxt clearly visible on the nearby surface.';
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

  it('warns when a word joiner splits the English word text in a brief', () => {
    const dir = temporaryFixture('senior62-forbidden-en-word-joiner-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand beside a pipe with te\u2060xt clearly visible on the nearby surface.';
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

  it('does not warn for an English brief with a word that merely contains text', () => {
    const dir = temporaryFixture('senior62-forbidden-en-texture-');
    editLesson(dir, 'en', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'Close view of a dry hand touching a pipe with a rough texture beside a clean fitting.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(false);
  });

  it('does not warn for an Arabic brief containing the word for advice', () => {
    const dir = temporaryFixture('senior62-forbidden-ar-advice-');
    editLesson(dir, 'ar', (lesson) => {
      orderBlock(lesson).pictures![0]!.picture.brief =
        'لقطة قريبة ليد جافة تمسك بمقبض أنبوب بعد سماع نصيحة من الفني مع إضاءة جانبية هادئة.';
    });
    const result = checkAcademyContent(dir);
    expect(
      result.issues.some(
        (issue) =>
          issue.severity === 'warning' &&
          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
      ),
    ).toBe(false);
  });
});
