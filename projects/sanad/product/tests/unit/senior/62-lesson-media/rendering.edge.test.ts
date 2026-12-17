import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { LessonBody } from '@/modules/academy/components/LessonBody';
import { LessonPicture } from '@/modules/academy/components/LessonPicture';
import { LessonReader } from '@/modules/academy/components/LessonReader';
import type {
  LessonContent,
  LessonContentPublic,
  LessonViewData,
  Picture,
  PictureCredit,
} from '@/modules/academy/types';

const testMessages = vi.hoisted(
  (): Record<string, string> => ({
    pictureWanted: 'Picture wanted',
    pictureCreditAi: 'AI illustration',
    pictureCreditPhoto: 'Photo',
    pictureCreditDrawing: 'Drawing',
    pictureOpen: 'Open larger picture',
    pictureDialogLabel: 'Picture preview',
    pictureClose: 'Close',
    videoUnavailable: 'Video clip ({caption})',
    keyPointsHeading: 'Key points',
    exerciseHeading: 'Practical exercise',
    exerciseSafetyHeading: 'Safety first',
    exerciseStepsHeading: 'Steps',
    exerciseDoneWhenHeading: 'Done when',
    warningHeading: 'Safety note',
    compareHeading: 'Good practice vs avoid',
    compareGood: 'Do this',
    compareBad: 'Avoid this',
    termsHeading: 'Key terms',
    diagramItemsLabel: 'Diagram items',
    diagramRight: 'Right way',
    diagramWrong: 'Wrong way',
    diagramReason: 'Why:',
    recapHeading: 'You should know',
    contentsTitle: 'In this lesson',
    contentsIntro: 'Introduction',
    contentsKeyPoints: 'Key points',
    contentsExercise: 'Practical exercise',
    contentsQuiz: 'Knowledge check',
    readingProgressLabel: 'Sections reached',
    readingProgressSummary: '{reached} of {total} sections reached',
    minutesLabel: '{minutes} min read',
    finishedBadge: 'Finished',
    inProgressBadge: 'In progress',
    aiNotice: 'AI lesson',
    lessonNavigation: 'Lesson navigation',
    previousLesson: 'Previous lesson',
    nextLesson: 'Next lesson',
    backToModule: 'Back to {module}',
    backToField: 'Field map',
    nextNotWritten: 'Next lesson is not written yet',
    markFinishedButton: 'Mark as finished',
    markFinishedSaving: 'Saving...',
    finishedMessage: 'You have finished this lesson.',
    finishByQuizHint: 'Pass the quiz to finish.',
    progressError: 'Could not save.',
    languageEn: 'English',
    languageAr: 'Arabic',
  }),
);

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, string | number>) => {
    let text = testMessages[key] ?? key;
    if (values) {
      for (const [name, value] of Object.entries(values)) {
        text = text.replace(`{${name}}`, String(value));
      }
    }
    return text;
  },
}));

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ refresh: () => undefined }),
  Link: function MockLink() {
    return null;
  },
}));

const sampleBrief = 'Close view of a hand turning a small valve beside a pipe.';
const sampleAlt = 'Hand turning a small valve.';

function picture(extra: Partial<Picture> = {}): Picture {
  return {
    brief: sampleBrief,
    alt: sampleAlt,
    ...extra,
  };
}

function sampleContent(blocks: LessonContent['blocks']): LessonContentPublic {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro: 'Intro',
    blocks,
    keyPoints: ['Remember this.'],
    exercise: {
      title: 'Exercise',
      steps: ['Do the exercise.'],
      doneWhen: 'The exercise is complete.',
      safety: [],
    },
    quiz: [],
  };
}

function sampleLesson(blocks: LessonContent['blocks']): LessonViewData {
  return {
    id: 'lesson-1',
    slug: 'fixture-lesson',
    sort: 1,
    title: { en: 'Fixture lesson', ar: 'درس تجريبي' },
    objectives: [],
    minutes: 10,
    course: {
      id: 'course-1',
      slug: 'fixture-course',
      level: 1,
      title: { en: 'Fixture course', ar: 'دورة تجريبية' },
      summary: { en: 'Course summary', ar: 'ملخص الدورة' },
      categorySlug: 'plumbing',
    },
    category: {
      slug: 'plumbing',
      icon: 'wrench',
      name: { en: 'Plumbing', ar: 'السباكة' },
    },
    hasContent: true,
    content: sampleContent(blocks),
    contentLocale: 'en',
    fallbackFromLocale: null,
    trust: 'general_ai',
    version: 1,
    requires: [],
    previousLesson: null,
    nextLesson: null,
    progress: {
      lessonId: 'lesson-1',
      status: 'not_started',
      finished: false,
      reachedBlocks: [],
      completedAt: null,
    },
    quizState: {
      hasQuiz: false,
      seed: 'seed',
      attemptsCount: 0,
      bestScore: null,
      passed: false,
    },
  };
}

describe('senior lesson media rendering', () => {
  it('renders a step picture under its own step inside the same list item', () => {
    const content = sampleContent([
      {
        type: 'steps',
        heading: 'Steps',
        items: ['First step', 'Second step with picture'],
        pictures: [
          {
            step: 1,
            picture: picture({ uploadId: 'step-image', credit: 'photo' }),
          },
        ],
      },
    ]);
    const html = renderToStaticMarkup(createElement(LessonBody, { content }));
    const stepPosition = html.indexOf('Second step with picture');
    const listItemEnd = html.indexOf('</li>', stepPosition);
    const figurePosition = html.indexOf('data-testid="lesson-picture"', stepPosition);

    expect(stepPosition).toBeGreaterThanOrEqual(0);
    expect(figurePosition).toBeGreaterThan(stepPosition);
    expect(figurePosition).toBeLessThan(listItemEnd);
    expect(html).toContain('src="/api/uploads/step-image/thumb"');
    expect(html).toContain('alt="Hand turning a small valve."');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('aspect-[4/3]');
    expect(html).toContain('Photo');
    expect(html).toContain('aria-label="Open larger picture"');
  });

  it('hides picture slots without uploads from learners in steps and image blocks', () => {
    const content = sampleContent([
      {
        type: 'steps',
        heading: 'Steps',
        items: ['Step without picture'],
        pictures: [{ step: 0, picture: picture() }],
      },
      {
        type: 'image',
        heading: 'Hidden image block heading',
        picture: picture(),
        caption: 'Hidden image caption',
      },
    ]);
    const html = renderToStaticMarkup(createElement(LessonBody, { content }));

    expect(html).toContain('Step without picture');
    expect(html).not.toContain('Picture wanted');
    expect(html).not.toContain(sampleBrief);
    expect(html).not.toContain('Hidden image block heading');
    expect(html).not.toContain('Hidden image caption');
    expect(html).not.toContain('data-testid="lesson-picture"');
    expect(html).not.toContain('data-testid="lesson-image"');
  });

  it('shows dashed Picture wanted boxes with the brief to administrators', () => {
    const content = sampleContent([
      {
        type: 'steps',
        heading: 'Steps',
        items: ['First step'],
        pictures: [{ step: 0, picture: picture() }],
      },
      {
        type: 'image',
        heading: 'Admin image block heading',
        picture: picture(),
        caption: 'Admin caption',
      },
    ]);
    const html = renderToStaticMarkup(
      createElement(LessonBody, { content, isAdmin: true }),
    );

    expect(html.match(/data-testid="lesson-picture-wanted"/g)).toHaveLength(2);
    expect(html).toContain('Picture wanted');
    expect(html).toContain(sampleBrief);
    expect(html).toContain('border-dashed');
    expect(html).toContain('Admin image block heading');
  });

  it('shows caption and the right credit label for each credit kind', () => {
    const cases: Array<[PictureCredit, string]> = [
      ['ai_illustration', 'AI illustration'],
      ['photo', 'Photo'],
      ['drawing', 'Drawing'],
    ];
    for (const [credit, label] of cases) {
      const html = renderToStaticMarkup(
        createElement(LessonPicture, {
          picture: picture({ uploadId: 'picture-credit', credit }),
          caption: 'Valve under the sink',
        }),
      );
      expect(html, credit).toContain(label);
      expect(html, credit).toContain('Valve under the sink');
      expect(html, credit).toContain('src="/api/uploads/picture-credit/thumb"');
    }
  });

  it('renders a video block with controls, metadata preload, poster, source and caption', () => {
    const content = sampleContent([
      { type: 'video', uploadId: 'video-1', caption: 'Watch this lesson clip' },
    ]);
    const html = renderToStaticMarkup(createElement(LessonBody, { content }));

    expect(html).toContain('<video');
    expect(html).toMatch(/<video[^>]*\bcontrols\b/);
    expect(html).toContain('preload="metadata"');
    expect(html).toContain('poster="/api/uploads/video-1/thumb"');
    expect(html).toContain('src="/api/uploads/video-1"');
    expect(html).toContain('Watch this lesson clip');
  });

  it('keeps the unavailable card when a video block has no upload id', () => {
    const content = sampleContent([
      { type: 'video', uploadId: '', caption: 'Missing clip' },
    ]);
    const html = renderToStaticMarkup(createElement(LessonBody, { content }));

    expect(html).not.toContain('<video');
    expect(html).toContain('Video clip (Missing clip)');
  });

  it('escapes HTML in a picture brief shown to administrators', () => {
    const content = sampleContent([
      {
        type: 'image',
        heading: 'Admin image',
        picture: picture({
          brief:
            '<script>alert(1)</script> Close view of a valve beside a pipe with dry hands.',
        }),
        caption: '',
      },
    ]);
    const html = renderToStaticMarkup(
      createElement(LessonBody, { content, isAdmin: true }),
    );

    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('escapes HTML in alt text and the caption of an attached picture', () => {
    const html = renderToStaticMarkup(
      createElement(LessonPicture, {
        picture: picture({
          uploadId: 'html-picture',
          credit: 'photo',
          alt: '"><img src=x onerror=alert(1)>',
        }),
        caption: '<b>Caption</b>',
      }),
    );

    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<b>Caption</b>');
    expect(html).toContain('&lt;b&gt;Caption&lt;/b&gt;');
  });

  it("hides an empty image block heading from the learner's table of contents", () => {
    const lesson = sampleLesson([
      { type: 'text', heading: 'Visible opening', body: 'Opening text.' },
      {
        type: 'image',
        heading: 'Secret picture place',
        picture: picture(),
        caption: '',
      },
      { type: 'text', heading: 'Visible closing', body: 'Closing text.' },
    ]);
    const html = renderToStaticMarkup(
      createElement(LessonReader, { lesson, locale: 'en' }),
    );

    expect(html).toContain('Visible opening');
    expect(html).not.toContain('Secret picture place');
  });

  it("does not count a hidden image block in the learner's reading progress total", () => {
    const lesson = sampleLesson([
      { type: 'text', heading: 'Visible opening', body: 'Opening text.' },
      {
        type: 'image',
        heading: 'Secret picture place',
        picture: picture(),
        caption: '',
      },
      { type: 'text', heading: 'Visible closing', body: 'Closing text.' },
    ]);
    const html = renderToStaticMarkup(
      createElement(LessonReader, { lesson, locale: 'en' }),
    );

    expect(html).toContain('0 of 2 sections reached');
  });

  it('passes isAdmin through LessonReader so administrators see the Picture wanted box', () => {
    const lesson = sampleLesson([
      { type: 'text', heading: 'Visible opening', body: 'Opening text.' },
      {
        type: 'image',
        heading: 'Admin picture place',
        picture: picture(),
        caption: '',
      },
    ]);
    const html = renderToStaticMarkup(
      createElement(LessonReader, { lesson, locale: 'en', isAdmin: true }),
    );

    expect(html).toContain('Picture wanted');
    expect(html).toContain(sampleBrief);
    expect(html).toContain('Admin picture place');
  });

  it('has the required English and Arabic picture labels in the message files', () => {
    const en = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'messages', 'en', 'academy.json'),
        'utf8',
      ),
    ) as { lesson: Record<string, string> };
    const ar = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'messages', 'ar', 'academy.json'),
        'utf8',
      ),
    ) as { lesson: Record<string, string> };

    expect(en.lesson.pictureWanted).toBe('Picture wanted');
    expect(en.lesson.pictureCreditAi).toBe('AI illustration');
    expect(en.lesson.pictureCreditPhoto).toBe('Photo');
    expect(en.lesson.pictureCreditDrawing).toBe('Drawing');
    expect(ar.lesson.pictureCreditAi).toBe('رسم توضيحي بالذكاء الاصطناعي');
    expect(ar.lesson.pictureCreditPhoto).toBe('صورة');
    expect(ar.lesson.pictureCreditDrawing).toBe('رسم');
    for (const key of [
      'pictureWanted',
      'pictureOpen',
      'pictureDialogLabel',
      'pictureClose',
    ]) {
      expect(ar.lesson[key]?.trim().length, key).toBeGreaterThan(0);
      expect(ar.lesson[key], key).not.toBe(en.lesson[key]);
    }
  });
});
