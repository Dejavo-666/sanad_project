import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { InteractiveDiagram } from '@/modules/academy/components/InteractiveDiagram';
import { LessonReportForm } from '@/modules/academy/components/LessonReportForm';
import { ModuleTest } from '@/modules/academy/components/ModuleTest';
import { OrderPractice } from '@/modules/academy/components/OrderPractice';
import {
  assignLabel,
  createLabelAssignment,
  firstUnassignedPart,
  isLabelingCorrect,
  isOrderCorrect,
  moveOrderItem,
  orderDisplay,
  shuffleLabels,
  shuffleOrder,
} from '@/modules/academy/practice';
import type { DiagramSpec } from '@/lib/diagram-spec';
import enAcademy from '../../../../messages/en/academy.json';
import arAcademy from '../../../../messages/ar/academy.json';
import enUi from '../../../../messages/en/ui.json';
import arUi from '../../../../messages/ar/ui.json';
import enVisuals from '../../../../messages/en/visuals.json';
import arVisuals from '../../../../messages/ar/visuals.json';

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

function renderWithMessages(
  locale: 'en' | 'ar',
  element: ReactNode,
): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages:
          locale === 'en'
            ? { academy: enAcademy, ui: enUi, visuals: enVisuals }
            : { academy: arAcademy, ui: arUi, visuals: arVisuals },
      },
      element,
    ),
  );
}

const compareSpec: DiagramSpec = {
  type: 'compare',
  right: {
    type: 'sequence',
    boxes: [
      { id: 'r1', label: 'Close valve' },
      { id: 'r2', label: 'Open tap' },
      { id: 'r3', label: 'Wait' },
    ],
  },
  wrong: {
    type: 'sequence',
    boxes: [
      { id: 'w1', label: 'Skip valve' },
      { id: 'w2', label: 'Force tap' },
      { id: 'w3', label: 'Ignore leak' },
    ],
  },
  reason: 'Isolate the supply first.',
  notes: { r1: 'Main valve on the cold supply.' },
};

describe('senior academy practice helpers', () => {
  it('shuffles order deterministically, never identity, and moves items safely', () => {
    const first = shuffleOrder(5, 'lesson-1', 'order:1');
    const second = shuffleOrder(5, 'lesson-1', 'order:1');
    expect(first).toEqual(second);
    expect(isOrderCorrect(first)).toBe(false);
    expect([...first].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);

    const display = orderDisplay(5, 'lesson-1', 'order:1');
    expect(display.order).toEqual(first);
    display.order.forEach((originalIndex, displayIndex) => {
      expect(display.positions[originalIndex]).toBe(displayIndex);
    });

    const moved = moveOrderItem(first, 0, 2);
    expect(moved[2]).toBe(first[0]);
    expect(isOrderCorrect([0, 1, 2])).toBe(true);
    expect(isOrderCorrect([1, 0, 2])).toBe(false);
    const original = [0, 1, 2];
    expect(moveOrderItem(original, -1, 1)).toEqual(original);
    expect(moveOrderItem(original, 0, 3)).toEqual(original);
    expect(moveOrderItem(original, 1, 1)).not.toBe(original);
  });

  it('assigns labels without duplicates and checks completion correctly', () => {
    const parts = [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta' },
      { id: 'c', label: 'Gamma' },
    ];
    const shuffled = shuffleLabels(parts, 'lesson-1', 'labels');
    expect(shuffled).toEqual(shuffleLabels(parts, 'lesson-1', 'labels'));
    expect(shuffled.map((item) => item.id)).not.toEqual(['a', 'b', 'c']);
    expect([...shuffled.map((item) => item.id)].sort()).toEqual(['a', 'b', 'c']);

    let assignment = createLabelAssignment(parts);
    expect(firstUnassignedPart(parts, assignment)).toBe('a');
    expect(isLabelingCorrect(parts, assignment)).toBe(false);
    expect(isLabelingCorrect([], {})).toBe(false);
    assignment = assignLabel(parts, assignment, 'a', 'a');
    assignment = assignLabel(parts, assignment, 'b', 'b');
    assignment = assignLabel(parts, assignment, 'c', 'c');
    expect(isLabelingCorrect(parts, assignment)).toBe(true);
    assignment = assignLabel(parts, assignment, 'a', 'b');
    expect(assignment.a).toBe('b');
    expect(assignment.b).toBeNull();
    expect(assignLabel(parts, assignment, 'missing', 'a')).toEqual(assignment);
  });
});

describe('senior academy interactive lesson components', () => {
  it('renders diagram part buttons, note panels and right-side label practice in English and Arabic', () => {
    for (const locale of ['en', 'ar'] as const) {
      const html = renderWithMessages(
        locale,
        createElement(InteractiveDiagram, {
          spec: compareSpec,
          heading: locale === 'ar' ? 'قارن الطريقتين' : 'Compare both ways',
          locale,
          seed: 'lesson-1',
          blockKey: 'diagram:0:compare',
        }),
      );
      expect(html).toContain('data-testid="diagram-part-r1"');
      expect(html).toContain('data-testid="diagram-part-w1"');
      expect(html).toContain('aria-expanded="false"');
      expect(html).toContain('data-testid="diagram-note-r1"');
      expect(html).toContain('data-testid="label-choice-r1"');
      expect(html).toContain('data-testid="label-choice-r2"');
      expect(html).toContain('data-testid="label-choice-r3"');
      expect(html).not.toContain('data-testid="label-choice-w1"');
      expect(html).toContain(
        locale === 'ar'
          ? arAcademy.lesson.labelPartsHeading
          : enAcademy.lesson.labelPartsHeading,
      );
    }
  });

  it('gives every diagram part button and note panel a unique DOM id even when ids sanitize alike', () => {
    const collidingSpec: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a:b', label: 'First part', kind: 'source' },
        { id: 'a-b', label: 'Second part', kind: 'outlet' },
      ],
      edges: [{ from: 'a:b', to: 'a-b', kind: 'water' }],
    };
    const html = renderWithMessages(
      'en',
      createElement(InteractiveDiagram, {
        spec: collidingSpec,
        heading: 'Collision diagram',
        locale: 'en',
        seed: 'lesson-1',
        blockKey: 'diagram:0:collision',
      }),
    );
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('renders the seeded order practice with buttons and both-language instructions', () => {
    const items = ['First step', 'Second step', 'Third step'];
    const expectedOrder = shuffleOrder(3, 'lesson-1', 'order:0:Steps');
    for (const locale of ['en', 'ar'] as const) {
      const html = renderWithMessages(
        locale,
        createElement(OrderPractice, {
          heading: 'Put the steps in order',
          items,
          seed: 'lesson-1',
          orderKey: 'order:0:Steps',
        }),
      );
      expect(html).toContain('data-testid="order-item-0"');
      expect(html).toContain('data-testid="order-item-1"');
      expect(html).toContain('data-testid="order-item-2"');
      expect(html).toContain('data-testid="order-move-up-0"');
      expect(html).toContain('data-testid="order-move-down-0"');
      expect(html).toContain(
        locale === 'ar'
          ? arAcademy.lesson.orderCheck
          : enAcademy.lesson.orderCheck,
      );
      const positions = expectedOrder.map((originalIndex) =>
        html.indexOf(`data-testid="order-item-${originalIndex}"`),
      );
      expect(positions.every((value) => value > 0)).toBe(true);
      expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    }
  });

  it('renders the module test unavailable state and the start button with localized text', () => {
    for (const locale of ['en', 'ar'] as const) {
      const unavailable = renderWithMessages(
        locale,
        createElement(ModuleTest, {
          courseId: 'course-1',
          locale,
          available: false,
          questionCount: 10,
          testPassed: false,
          finished: false,
          bestTestScore: null,
        }),
      );
      const unavailableText =
        locale === 'ar'
          ? arAcademy.course.moduleTestUnavailableTitle
          : enAcademy.course.moduleTestUnavailableTitle;
      expect(unavailable).toContain(unavailableText);
      expect(unavailable).not.toContain('data-testid="module-test-start"');

      const available = renderWithMessages(
        locale,
        createElement(ModuleTest, {
          courseId: 'course-1',
          locale,
          available: true,
          questionCount: 10,
          testPassed: false,
          finished: false,
          bestTestScore: null,
        }),
      );
      const startLabel =
        locale === 'ar'
          ? arAcademy.course.moduleTestStart
          : enAcademy.course.moduleTestStart;
      expect(available).toContain('data-testid="module-test-start"');
      expect(available).toContain(startLabel);
    }
  });

  it('uses the send-report message on the lesson report submit button', () => {
    for (const locale of ['en', 'ar'] as const) {
      const html = renderWithMessages(
        locale,
        createElement(LessonReportForm, {
          lessonId: 'lesson-1',
          locale,
        }),
      );
      const match =
        /<button[^>]*data-testid="lesson-report-submit"[^>]*>([\s\S]*?)<\/button>/.exec(
          html,
        );
      expect(match, locale).not.toBeNull();
      const buttonText = (match?.[1] ?? '').replace(/<[^>]+>/g, '').trim();
      const expected =
        locale === 'ar'
          ? arAcademy.lesson.reportMistakeSubmit
          : enAcademy.lesson.reportMistakeSubmit;
      expect(buttonText, locale).toBe(expected);
    }
  });
});
