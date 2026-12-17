import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import enVisuals from '../../../../messages/en/visuals.json';
import arVisuals from '../../../../messages/ar/visuals.json';
import { VisualsPanel } from '@/modules/visuals/components/VisualsPanel';
import type { VisualView } from '@/modules/visuals/types';

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ refresh: () => undefined, push: () => undefined }),
}));

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
}>;

function wrap(
  props: Parameters<typeof VisualsPanel>[0],
  locale: 'en' | 'ar' = 'en',
): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: { visuals: locale === 'ar' ? arVisuals : enVisuals },
      },
      createElement(VisualsPanel, props),
    ),
  );
}

function tagFor(html: string, testId: string): string {
  const index = html.indexOf(`data-testid="${testId}"`);
  if (index < 0) {
    return '';
  }
  const start = html.lastIndexOf('<', index);
  const end = html.indexOf('>', index);
  return html.slice(start, end + 1);
}

function isDisabled(html: string, testId: string): boolean {
  return /\sdisabled(?:="")?(?=[\s/>])/.test(tagFor(html, testId));
}

const diagramVisual: VisualView = {
  id: 'v-diagram',
  projectId: 'project-1',
  guideId: 'guide-1',
  stepKey: 'step-1',
  kind: 'diagram',
  uploadId: null,
  spec: {
    type: 'sequence',
    boxes: [
      { id: 'a', label: 'One' },
      { id: 'b', label: 'Two' },
      { id: 'c', label: 'Three' },
    ],
  },
  label: 'Order',
  nameKey: null,
  status: 'ready',
  hiddenMarks: [],
  imageUrl: null,
  thumbUrl: null,
  errorCode: null,
  createdAt: '2026-12-16T00:00:00.000Z',
  updatedAt: '2026-12-16T00:00:00.000Z',
};

const baseProps = {
  projectId: 'project-1',
  guideId: 'guide-1',
  stepKey: 'step-1',
  visuals: [] as VisualView[],
  locale: 'en' as const,
  aiAvailable: true,
  aiReason: null,
  canAutoRequest: true,
};

describe('senior VisualsPanel edge cases', () => {
  it('explains the budget and disables make-all when the step has no pictures yet', () => {
    const html = wrap({
      ...baseProps,
      aiAvailable: false,
      aiReason: 'budget_reached',
    });
    expect(html).toContain('spending limit');
    expect(isDisabled(html, 'make-all-visuals-button')).toBe(true);
  });

  it('keeps the budget explanation visible when the step already has a non-AI diagram', () => {
    const html = wrap({
      ...baseProps,
      visuals: [diagramVisual],
      aiAvailable: false,
      aiReason: 'budget_reached',
    });
    expect(html).toContain('data-testid="visual-card-diagram"');
    expect(html).toContain('spending limit');
    expect(isDisabled(html, 'make-all-visuals-button')).toBe(true);
  });

  it('explains a missing AI connection in Arabic and disables make-all', () => {
    const html = wrap(
      {
        ...baseProps,
        locale: 'ar',
        aiAvailable: false,
        aiReason: 'no_key',
      },
      'ar',
    );
    expect(html).toContain('خدمة الذكاء الاصطناعي غير متصلة');
    expect(html).toContain('صور هذه الخطوة');
    expect(isDisabled(html, 'make-all-visuals-button')).toBe(true);
  });

  it('hides the make-all button in read-only mode', () => {
    const html = wrap({
      ...baseProps,
      readOnly: true,
    });
    expect(html).toContain('data-testid="step-visuals"');
    expect(html).not.toContain('make-all-visuals-button');
  });

  it('renders the make-all button enabled when AI is available and not read-only', () => {
    const html = wrap(baseProps);
    expect(html).toContain('Make pictures for all steps');
    expect(isDisabled(html, 'make-all-visuals-button')).toBe(false);
    expect(html).toContain('No pictures have been made for this step yet.');
  });
});
