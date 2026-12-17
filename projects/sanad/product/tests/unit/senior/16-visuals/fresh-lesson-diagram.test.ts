import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import enAcademy from '../../../../messages/en/academy.json';
import arAcademy from '../../../../messages/ar/academy.json';
import enUi from '../../../../messages/en/ui.json';
import arUi from '../../../../messages/ar/ui.json';
import enVisuals from '../../../../messages/en/visuals.json';
import arVisuals from '../../../../messages/ar/visuals.json';
import { LessonReader } from '@/modules/academy/components/LessonReader';
import type {
  LessonContentPublic,
  LessonViewData,
} from '@/modules/academy/types';
import type { DiagramSpec } from '@/modules/visuals/types';

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ refresh: () => undefined }),
  Link: function MockLink() {
    return null;
  },
}));

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function sampleContent(
  blocks: LessonContentPublic['blocks'],
): LessonContentPublic {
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

function sampleLesson(
  blocks: LessonContentPublic['blocks'],
  options: { locale: 'en' | 'ar' },
): LessonViewData {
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
    contentLocale: options.locale,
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

const compareSpec: DiagramSpec = {
  type: 'compare',
  right: {
    type: 'sequence',
    boxes: [
      { id: 'r1', label: 'أغلق الصمام' },
      { id: 'r2', label: 'أزل القديم' },
      { id: 'r3', label: 'ركّب الجديد' },
    ],
  },
  wrong: {
    type: 'sequence',
    boxes: [
      { id: 'w1', label: 'ابدأ مباشرة' },
      { id: 'w2', label: 'تجاهل الصمام' },
      { id: 'w3', label: 'لا تختبر' },
    ],
  },
  reason: 'الماء يجب أن يُغلق أولاً.',
};

const flowSpec: DiagramSpec = {
  type: 'flow',
  direction: 'horizontal',
  nodes: [
    { id: 'a', label: 'Close the valve', kind: 'source' },
    { id: 'b', label: 'Open the tap', kind: 'outlet' },
  ],
  edges: [{ from: 'a', to: 'b', kind: 'water', label: 'Flow' }],
};

describe('senior visuals fresh lesson diagram integration', () => {
  it('renders a lesson diagram as an Arabic SVG with the text fallback kept for screen readers', () => {
    const lesson = sampleLesson(
      [{ type: 'diagram', heading: 'قارن الطريقتين', spec: compareSpec }],
      { locale: 'ar' },
    );
    const html = renderToStaticMarkup(
      createElement(
        Provider,
        {
          locale: 'ar',
          messages: { academy: arAcademy, visuals: arVisuals, ui: arUi },
        },
        createElement(LessonReader, { lesson, locale: 'ar' }),
      ),
    );
    expect(html).toContain('data-testid="visual-diagram"');
    expect(html).toContain('data-diagram-type="compare"');
    expect(html).toContain('role="img"');
    expect(html).toContain('الصحيح');
    expect(html).toContain('الخطأ');
    expect(html).toContain('السبب');
    expect(html).toContain('قارن الطريقتين');
    expect(html).not.toContain('>Right<');
    expect(html).toContain('data-testid="lesson-diagram-text-fallback"');
    expect(html).toContain('class="sr-only"');
  });

  it('renders an English lesson flow diagram with its heading as the title', () => {
    const lesson = sampleLesson(
      [{ type: 'diagram', heading: 'Water path', spec: flowSpec }],
      { locale: 'en' },
    );
    const html = renderToStaticMarkup(
      createElement(
        Provider,
        {
          locale: 'en',
          messages: { academy: enAcademy, visuals: enVisuals, ui: enUi },
        },
        createElement(LessonReader, { lesson, locale: 'en' }),
      ),
    );
    expect(html).toContain('data-testid="visual-diagram"');
    expect(html).toContain('data-diagram-type="flow"');
    expect(html).toContain('<title');
    expect(html).toContain('Water path');
    expect(html).toContain('Close the valve');
    expect(html).toContain('Open the tap');
  });

  it('lets a caller override the lesson diagram renderer while keeping the text fallback', () => {
    const lesson = sampleLesson(
      [{ type: 'diagram', heading: 'Custom heading', spec: flowSpec }],
      { locale: 'en' },
    );
    const html = renderToStaticMarkup(
      createElement(
        Provider,
        {
          locale: 'en',
          messages: { academy: enAcademy, visuals: enVisuals, ui: enUi },
        },
        createElement(LessonReader, {
          lesson,
          locale: 'en',
          renderDiagram: (spec, heading) => {
            void spec;
            return createElement(
              'div',
              { 'data-testid': 'custom-lesson-diagram' },
              heading,
            );
          },
        }),
      ),
    );
    expect(html).toContain('data-testid="custom-lesson-diagram"');
    expect(html).toContain('Custom heading');
    expect(html).not.toContain('data-testid="visual-diagram"');
    expect(html).toContain('data-testid="lesson-diagram-text-fallback"');
  });
});
