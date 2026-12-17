import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import enVisuals from '../../../messages/en/visuals.json';
import arVisuals from '../../../messages/ar/visuals.json';
import { AnnotatedPhoto } from '@/modules/visuals/components/AnnotatedPhoto';
import { Compare } from '@/modules/visuals/components/Compare';
import { Diagram } from '@/modules/visuals/components/Diagram';
import { Illustration } from '@/modules/visuals/components/Illustration';
import { ManualPage } from '@/modules/visuals/components/ManualPage';
import { ToolPicture } from '@/modules/visuals/components/ToolPicture';
import { VisualCard } from '@/modules/visuals/components/VisualCard';
import type { DiagramSpec, PhotoMark, VisualView } from '@/modules/visuals/types';

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
}>;

function wrap(
  element: ReactNode,
  locale: 'en' | 'ar' = 'en',
): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: {
          visuals: locale === 'ar' ? arVisuals : enVisuals,
        },
      },
      element,
    ),
  );
}

const marks: PhotoMark[] = [
  { label: 'Isolation valve', box: [200, 100, 400, 300], kind: 'part' },
  { label: 'انظر إلى الصمام', box: [300, 400, 500, 700], kind: 'look_here' },
  { label: 'Hot pipe', box: [500, 500, 700, 800], kind: 'danger' },
  { label: 'Turn this way', box: [100, 600, 300, 900], kind: 'direction' },
];

const specs: Record<DiagramSpec['type'], DiagramSpec> = {
  flow: {
    type: 'flow',
    direction: 'horizontal',
    nodes: [
      { id: 'a', label: 'Water valve', kind: 'source' },
      { id: 'b', label: 'Tap outlet', kind: 'outlet' },
    ],
    edges: [
      { from: 'a', to: 'b', kind: 'water', label: 'Cold water flow' },
    ],
  },
  assembly: {
    type: 'assembly',
    axis: 'horizontal',
    parts: [
      { id: 'a', label: 'Nut', shape: 'ring' },
      { id: 'b', label: 'Washer', shape: 'seal' },
      { id: 'c', label: 'Bolt', shape: 'bolt' },
    ],
  },
  section: {
    type: 'section',
    direction: 'top_to_bottom',
    layers: [
      { id: 'a', label: 'Wall', thickness: 'medium' },
      { id: 'b', label: 'Pipe bed', thickness: 'thick' },
    ],
  },
  dimension: {
    type: 'dimension',
    shape: 'rectangle',
    sides: [
      {
        id: 'width',
        label: 'Width',
        value: 40,
        unit: 'cm',
        source: { kind: 'measurement', id: 'm1' },
      },
      {
        id: 'height',
        label: 'Height',
        value: 30,
        unit: 'cm',
        source: { kind: 'measurement', id: 'm2' },
      },
    ],
  },
  sequence: {
    type: 'sequence',
    boxes: [
      { id: 'a', label: 'Check' },
      { id: 'b', label: 'Do' },
      { id: 'c', label: 'Test' },
    ],
  },
  compare: {
    type: 'compare',
    right: {
      type: 'sequence',
      boxes: [
        { id: 'r1', label: 'Close valve' },
        { id: 'r2', label: 'Remove old' },
        { id: 'r3', label: 'Fit new' },
      ],
    },
    wrong: {
      type: 'sequence',
      boxes: [
        { id: 'w1', label: 'Remove wet' },
        { id: 'w2', label: 'Skip valve' },
        { id: 'w3', label: 'Ignore drip' },
      ],
    },
    reason: 'Isolate the water first.',
  },
};

describe('visual components', () => {
  it('renders all six diagram types in English and Arabic as accessible SVG', () => {
    for (const locale of ['en', 'ar'] as const) {
      for (const spec of Object.values(specs)) {
        const html = wrap(createElement(Diagram, { spec, locale }), locale);
        expect(html).toContain('data-testid="visual-diagram"');
        expect(html).toContain(`data-diagram-type="${spec.type}"`);
        expect(html).toContain('role="img"');
        expect(html).toContain('<title');
        expect(html).toContain('<desc');
        expect(html).toContain('<svg');
        expect(html).toContain('viewBox="0 0');
        expect(html).toContain('data-label-rect=');
        expect(html).not.toContain('<img');
      }
    }
  });

  it('renders an annotated photo with numbered marks, legend, honest caption and hide buttons', () => {
    const html = wrap(
      createElement(AnnotatedPhoto, {
        uploadId: 'photo-1',
        marks,
        hiddenMarks: [2],
        locale: 'en',
        projectId: 'project-1',
        visualId: 'visual-1',
      }),
    );
    expect(html).toContain('data-testid="visual-annotated-photo"');
    expect(html).toContain('src="/api/uploads/photo-1"');
    expect(html).toContain(
      'Your photo. Marks were placed by AI and can be slightly off.',
    );
    expect(html).toContain('data-testid="annotated-photo-legend"');
    expect(html).toContain('Isolation valve');
    expect(html).toContain('انظر إلى الصمام');
    expect(html).toContain('Turn this way');
    expect(html).not.toContain('Hot pipe');
    expect(html).toContain('data-testid="hide-mark-0"');
    expect(html).toContain('Mark is wrong');
    expect(html).toContain('data-mark-index="0"');
    expect(html).not.toContain('data-mark-index="2"');
    // The overlay stretches with the photo and the wrapper has no fixed width.
    expect(html).toContain('preserveAspectRatio="none"');
    expect(html).toContain('w-full');
  });

  it('renders the manual page frame only for PDFs, with the document label and page number', () => {
    const html = wrap(
      createElement(ManualPage, {
        documentId: 'doc-1',
        page: 7,
        title: 'Pump manual',
        mime: 'application/pdf',
      }),
    );
    expect(html).toContain('data-testid="visual-manual-page"');
    expect(html).toContain('From the document you added');
    expect(html).toContain('Pump manual');
    expect(html).toContain('Page 7');
    expect(html).toContain('/api/documents/doc-1/file#page=7');
    const hidden = wrap(
      createElement(ManualPage, {
        documentId: 'doc-2',
        page: 1,
        title: 'Web page',
        mime: 'text/html',
      }),
    );
    expect(hidden).toBe('');
  });

  it('always labels an AI illustration and never shows a failed one', () => {
    const ready = wrap(
      createElement(Illustration, {
        uploadId: 'ill-1',
        alt: 'Hands holding a spanner',
        status: 'ready',
      }),
    );
    expect(ready).toContain('data-testid="visual-illustration"');
    expect(ready).toContain('AI illustration, not your exact model');
    expect(ready).toContain('/api/uploads/ill-1');
    const failed = wrap(
      createElement(Illustration, {
        uploadId: 'ill-2',
        alt: 'Should not show',
        status: 'failed',
        errorCode: 'check_failed',
      }),
    );
    expect(failed).not.toContain('<img');
    expect(failed).not.toContain('/api/uploads/ill-2');
    const budget = wrap(
      createElement(Illustration, {
        uploadId: null,
        status: 'failed',
        errorCode: 'budget_reached',
      }),
    );
    expect(budget).not.toContain('<img');
    expect(budget).toContain('spending limit');
  });

  it('renders compare side by side or with an accessible Arabic slider', () => {
    const side = wrap(
      createElement(Compare, {
        before: { uploadId: 'before-1', alt: 'Before', label: 'Before' },
        after: { uploadId: 'after-1', alt: 'After', label: 'After' },
        mode: 'side_by_side',
      }),
    );
    expect(side).toContain('data-testid="visual-compare"');
    expect(side).toContain('data-mode="side_by_side"');
    expect(side).toContain('/api/uploads/before-1');
    expect(side).toContain('/api/uploads/after-1');
    const slider = wrap(
      createElement(Compare, {
        expected: { uploadId: 'expected-1', alt: 'Expected', label: 'Expected' },
        own: { uploadId: 'own-1', alt: 'Own photo', label: 'Own photo' },
        mode: 'slider',
        locale: 'ar',
      }),
      'ar',
    );
    expect(slider).toContain('data-mode="slider"');
    expect(slider).toContain('data-testid="compare-slider"');
    expect(slider).toContain('type="range"');
    expect(slider).toContain('dir="rtl"');
    expect(slider).toContain('aria-label="موضع المقارنة"');
    expect(slider).toContain('aria-valuenow="50"');
  });

  it('renders a visual card with kind label and a tool picture placeholder or picture', () => {
    const visual: VisualView = {
      id: 'v1',
      projectId: 'project-1',
      guideId: 'guide-1',
      stepKey: 'step-1',
      kind: 'diagram',
      uploadId: null,
      spec: specs.dimension,
      label: 'Cartridge width',
      nameKey: null,
      status: 'ready',
      hiddenMarks: [],
      imageUrl: null,
      thumbUrl: null,
      errorCode: null,
      createdAt: '2026-12-16T00:00:00.000Z',
      updatedAt: '2026-12-16T00:00:00.000Z',
    };
    const card = wrap(createElement(VisualCard, { visual }));
    expect(card).toContain('data-testid="visual-card-diagram"');
    expect(card).toContain('>Diagram<');
    expect(card).toContain('role="img"');

    const tool = wrap(
      createElement(ToolPicture, {
        projectId: 'project-1',
        toolKey: 'spanner',
        toolName: 'Adjustable spanner',
        initialVisual: {
          ...visual,
          id: 'tool-visual',
          projectId: null,
          guideId: null,
          stepKey: null,
          kind: 'illustration',
          uploadId: 'tool-upload',
          spec: {
            brief: 'A spanner by itself.',
            alt: 'Adjustable spanner',
            toolKey: 'spanner',
            toolName: 'Adjustable spanner',
          },
          label: 'Adjustable spanner',
          nameKey: 'tool:spanner|adjustable spanner',
          status: 'ready',
        },
      }),
    );
    expect(tool).toContain('data-testid="tool-picture-spanner"');
    expect(tool).toContain('AI illustration, not your exact model');
    expect(tool).toContain('/api/uploads/tool-upload');
  });

  it('draws a card-coloured background behind every flow edge label, after all edge lines', () => {
    for (const direction of ['horizontal', 'vertical'] as const) {
      const spec: DiagramSpec = {
        type: 'flow',
        direction,
        nodes: [
          { id: 'a', label: 'Water valve', kind: 'source' },
          { id: 'b', label: 'Mixer', kind: 'part' },
          { id: 'c', label: 'Tap outlet', kind: 'outlet' },
        ],
        edges: [
          { from: 'a', to: 'b', kind: 'water', label: 'Cold water' },
          { from: 'b', to: 'c', kind: 'water', label: 'Warm water' },
        ],
      };
      for (const locale of ['en', 'ar'] as const) {
        const html = wrap(createElement(Diagram, { spec, locale }), locale);
        const backgrounds = html.match(/data-edge-label-bg=""/g) ?? [];
        expect(backgrounds).toHaveLength(2);
        const firstBackground = html.indexOf('data-edge-label-bg');
        const edgeLines = [...html.matchAll(/<(?:path|line)[^>]*data-edge-index=/g)];
        expect(edgeLines).toHaveLength(2);
        for (const line of edgeLines) {
          expect(line.index!).toBeLessThan(firstBackground);
        }
        expect(html).toMatch(/<rect data-edge-label-bg=""[^>]*fill="var\(--color-card\)"/);
      }
    }
  });
});
