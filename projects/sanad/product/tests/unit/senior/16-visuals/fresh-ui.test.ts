import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import enVisuals from '../../../../messages/en/visuals.json';
import arVisuals from '../../../../messages/ar/visuals.json';
import { Diagram } from '@/modules/visuals/components/Diagram';
import { ManualPage } from '@/modules/visuals/components/ManualPage';
import { ToolPicture } from '@/modules/visuals/components/ToolPicture';
import { VisualCard } from '@/modules/visuals/components/VisualCard';
import { VisualsPanel } from '@/modules/visuals/components/VisualsPanel';
import type { DiagramSpec, VisualView } from '@/modules/visuals/types';

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ refresh: () => undefined, push: () => undefined }),
}));

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function wrap(element: ReactNode, locale: 'en' | 'ar' = 'en'): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: { visuals: locale === 'ar' ? arVisuals : enVisuals },
      },
      element,
    ),
  );
}

const specs: Record<string, DiagramSpec> = {
  flow: {
    type: 'flow',
    direction: 'horizontal',
    nodes: [
      { id: 'a', label: 'المصدر', kind: 'source' },
      { id: 'b', label: 'المخرج', kind: 'outlet' },
    ],
    edges: [{ from: 'a', to: 'b', kind: 'water', label: 'التدفق' }],
  },
  assembly: {
    type: 'assembly',
    axis: 'horizontal',
    parts: [
      { id: 'a', label: 'صامولة', shape: 'ring' },
      { id: 'b', label: 'جلبة', shape: 'seal' },
    ],
  },
  section: {
    type: 'section',
    direction: 'top_to_bottom',
    layers: [
      { id: 'a', label: 'تربة', thickness: 'thick' },
      { id: 'b', label: 'أنبوب', thickness: 'medium' },
    ],
  },
  dimension: {
    type: 'dimension',
    shape: 'rectangle',
    sides: [
      {
        id: 'width',
        label: 'العرض',
        value: 40,
        unit: 'cm',
        source: { kind: 'measurement', id: 'm1' },
      },
    ],
  },
  sequence: {
    type: 'sequence',
    boxes: [
      { id: 'a', label: 'افحص' },
      { id: 'b', label: 'نفذ' },
      { id: 'c', label: 'تحقق' },
    ],
  },
  compare: {
    type: 'compare',
    right: {
      type: 'sequence',
      boxes: [
        { id: 'r1', label: 'أغلق' },
        { id: 'r2', label: 'أزل' },
        { id: 'r3', label: 'ركب' },
      ],
    },
    wrong: {
      type: 'sequence',
      boxes: [
        { id: 'w1', label: 'ابدأ' },
        { id: 'w2', label: 'تجاهل' },
        { id: 'w3', label: 'لا تختبر' },
      ],
    },
    reason: 'الترتيب مهم.',
  },
};

function baseVisual(overrides: Partial<VisualView> = {}): VisualView {
  return {
    id: 'visual-1',
    projectId: 'project-1',
    guideId: 'guide-1',
    stepKey: 'step-1',
    kind: 'diagram',
    uploadId: null,
    spec: specs.sequence!,
    label: 'الترتيب',
    nameKey: null,
    status: 'ready',
    hiddenMarks: [],
    imageUrl: null,
    thumbUrl: null,
    errorCode: null,
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
    ...overrides,
  };
}

describe('senior visuals fresh UI cases', () => {
  it('renders every diagram type in Arabic with linked title and description ids and token colours', () => {
    const titles = arVisuals.diagram.types as Record<string, string>;
    for (const [type, spec] of Object.entries(specs)) {
      const html = wrap(createElement(Diagram, { spec, locale: 'ar' }), 'ar');
      expect(html, type).toContain(`data-diagram-type="${type}"`);
      expect(html, type).toContain('role="img"');
      expect(html, type).toContain(titles[type]!);
      expect(html, type).toContain('var(--color-');
      expect(html, type).not.toContain('<foreignObject');
      expect(html, type).not.toContain('<img');
      const labelled = /aria-labelledby="([^"]+)"/.exec(html);
      const described = /aria-describedby="([^"]+)"/.exec(html);
      expect(labelled?.[1], type).toBeTruthy();
      expect(described?.[1], type).toBeTruthy();
      expect(html, type).toContain(`<title id="${labelled?.[1]}">`);
      expect(html, type).toContain(`<desc id="${described?.[1]}">`);
    }
  });

  it('shows a pending illustration message while keeping a ready diagram usable in both languages', () => {
    const visuals: VisualView[] = [
      baseVisual({
        id: 'pending-ill',
        kind: 'illustration',
        status: 'pending',
        uploadId: null,
        label: 'Hands',
        spec: { brief: 'Hands turning a valve.', alt: 'Hands turning a valve.' },
      }),
      baseVisual({ id: 'ready-diagram', kind: 'diagram', label: 'Steps' }),
    ];
    for (const locale of ['en', 'ar'] as const) {
      const html = wrap(
        createElement(VisualsPanel, {
          projectId: 'project-1',
          guideId: 'guide-1',
          stepKey: 'step-1',
          visuals,
          locale,
          aiAvailable: true,
          aiReason: null,
          canAutoRequest: false,
        }),
        locale,
      );
      const messages = locale === 'ar' ? arVisuals : enVisuals;
      expect(html, locale).toContain('data-testid="visual-pending"');
      expect(html, locale).toContain(messages.pending);
      expect(html, locale).toContain('data-testid="visual-card-diagram"');
      expect(html, locale).toContain('data-testid="visual-diagram"');
      expect(html, locale).toContain('role="img"');
    }
  });

  it('labels ready illustrations in both languages on cards and shared tool pictures', () => {
    const card = wrap(
      createElement(VisualCard, {
        visual: baseVisual({
          id: 'ill-card',
          kind: 'illustration',
          status: 'ready',
          uploadId: 'ill-upload',
          label: 'Hands on valve',
          spec: { brief: 'Hands turning a valve.', alt: 'Hands on valve' },
        }),
        locale: 'en',
      }),
    );
    expect(card).toContain('AI illustration, not your exact model');
    expect(card).toContain('/api/uploads/ill-upload');
    expect(card).toContain('alt="Hands on valve"');

    const tool = wrap(
      createElement(ToolPicture, {
        projectId: 'project-1',
        toolKey: 'spanner',
        toolName: 'مفتاح إنجليزي',
        locale: 'ar',
        initialVisual: baseVisual({
          id: 'tool-visual',
          projectId: null,
          guideId: null,
          stepKey: null,
          kind: 'illustration',
          uploadId: 'tool-upload',
          label: 'مفتاح إنجليزي',
          spec: { brief: 'مفتاح.', alt: 'مفتاح إنجليزي' },
        }),
      }),
      'ar',
    );
    expect(tool).toContain(arVisuals.illustration.label);
    expect(tool).toContain('/api/uploads/tool-upload');
    expect(tool).toContain('alt="مفتاح إنجليزي"');
    expect(tool).not.toContain('data-testid="tool-picture-request-spanner"');
  });

  it('renders the manual page label, title and page in Arabic for a PDF', () => {
    const html = wrap(
      createElement(ManualPage, {
        documentId: 'doc-1',
        page: 7,
        title: 'دليل المضخة',
        mime: 'application/pdf',
      }),
      'ar',
    );
    expect(html).toContain(arVisuals.manualPage.label);
    expect(html).toContain('دليل المضخة');
    expect(html).toContain('الصفحة 7');
    expect(html).toContain('/api/documents/doc-1/file#page=7');
    expect(html).toContain('<iframe');
  });
});
