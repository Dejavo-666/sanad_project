import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import enVisuals from '../../../../messages/en/visuals.json';
import arVisuals from '../../../../messages/ar/visuals.json';
import { AnnotatedPhoto } from '@/modules/visuals/components/AnnotatedPhoto';
import { Compare } from '@/modules/visuals/components/Compare';
import { Diagram } from '@/modules/visuals/components/Diagram';
import { Illustration } from '@/modules/visuals/components/Illustration';
import { ManualPage } from '@/modules/visuals/components/ManualPage';
import { ToolPicture } from '@/modules/visuals/components/ToolPicture';
import { VisualCard } from '@/modules/visuals/components/VisualCard';
import type {
  DiagramSpec,
  PhotoMark,
  VisualView,
} from '@/modules/visuals/types';

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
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

function baseVisual(overrides: Partial<VisualView> = {}): VisualView {
  return {
    id: 'visual-1',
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
    label: null,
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

function collectKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return [prefix];
  }
  const keys: string[] = [];
  for (const [key, child] of Object.entries(value)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (typeof child === 'object' && child !== null && !Array.isArray(child)) {
      keys.push(...collectKeys(child, next));
    } else {
      keys.push(next);
    }
  }
  return keys.sort();
}

describe('senior visuals components edge cases', () => {
  it('keeps the English and Arabic visuals message keys identical with non-empty text', () => {
    expect(collectKeys(arVisuals)).toEqual(collectKeys(enVisuals));
    const check = (value: unknown) => {
      if (typeof value === 'string') {
        expect(value.trim().length).toBeGreaterThan(0);
      } else if (typeof value === 'object' && value !== null) {
        Object.values(value).forEach(check);
      }
    };
    check(enVisuals);
    check(arVisuals);
  });

  it('renders Arabic compare diagram labels from the Arabic messages, not English defaults', () => {
    const spec: DiagramSpec = {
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
    const html = wrap(createElement(Diagram, { spec, locale: 'ar' }), 'ar');
    expect(html).toContain('الصحيح');
    expect(html).toContain('الخطأ');
    expect(html).toContain('السبب');
    expect(html).not.toContain('>Right<');
    expect(html).not.toContain('>Wrong<');
    expect(html).toContain('role="img"');
    expect(html).toContain('<title');
    expect(html).toContain('<desc');
  });

  it('escapes HTML-like user text in marks, diagram labels and headings', () => {
    const mark: PhotoMark = {
      label: '<b>Valve</b>',
      box: [100, 100, 400, 400],
      kind: 'part',
    };
    const photo = wrap(
      createElement(AnnotatedPhoto, {
        uploadId: 'photo-1',
        marks: [mark],
        alt: '<script>alert(1)</script>',
      }),
    );
    expect(photo).not.toContain('<b>Valve</b>');
    expect(photo).not.toContain('<script>alert(1)</script>');
    expect(photo).toContain('&lt;b&gt;Valve&lt;/b&gt;');

    const spec: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: '<script>x</script>', kind: 'source' },
        { id: 'b', label: 'Outlet', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
    };
    const diagram = wrap(
      createElement(Diagram, { spec, title: '<img src=x onerror=alert(1)>' }),
    );
    expect(diagram).not.toContain('<script>x</script>');
    expect(diagram).toContain('&lt;script&gt;x&lt;/script&gt;');
    expect(diagram).not.toContain('<img src=x');
  });

  it('filters invalid photo marks and hides mark controls when read-only', () => {
    const marks: PhotoMark[] = [
      { label: 'Valid', box: [100, 100, 400, 400], kind: 'part' },
      { label: 'Look', box: [300, 300, 600, 600], kind: 'look_here' },
      { label: 'Outside', box: [100, 100, 1200, 400], kind: 'part' },
      { label: '   ', box: [200, 200, 500, 500], kind: 'danger' },
    ];
    const readOnly = wrap(
      createElement(AnnotatedPhoto, {
        uploadId: 'photo-1',
        marks,
        locale: 'ar',
        projectId: 'project-1',
        visualId: 'visual-1',
        readOnly: true,
      }),
      'ar',
    );
    expect(readOnly).toContain('Valid');
    expect(readOnly).toContain('Look');
    expect(readOnly).not.toContain('Outside');
    expect(readOnly).not.toContain('data-testid="hide-mark-0"');
    expect(readOnly).toContain('صورتك. وضع الذكاء الاصطناعي العلامات وقد تكون غير دقيقة قليلاً.');
    expect(readOnly).toContain('dir="rtl"');
    expect(readOnly).toContain('data-mark-index="0"');
    expect(readOnly).toContain('data-mark-index="1"');
    expect(readOnly).not.toContain('data-mark-index="2"');
  });

  it('never shows an image for pending, failed or upload-less illustrations and explains budget stops', () => {
    const pending = wrap(
      createElement(Illustration, {
        uploadId: 'should-not-show',
        alt: 'Pending image',
        status: 'pending',
      }),
    );
    expect(pending).not.toContain('<img');
    expect(pending).not.toContain('/api/uploads/should-not-show');

    const failed = wrap(
      createElement(Illustration, {
        uploadId: 'should-not-show',
        alt: 'Failed image',
        status: 'failed',
        errorCode: 'check_failed',
      }),
    );
    expect(failed).not.toContain('<img');
    expect(failed).not.toContain('/api/uploads/should-not-show');

    const budget = wrap(
      createElement(Illustration, {
        uploadId: null,
        status: 'failed',
        errorCode: 'budget_reached',
      }),
      'ar',
    );
    expect(budget).not.toContain('<img');
    expect(budget).toContain('حدّ الإنفاق');
  });

  it('renders manual pages only for PDF mime types including parameters and uppercase', () => {
    const pdf = wrap(
      createElement(ManualPage, {
        documentId: 'doc/1',
        page: 12,
        title: 'Pump manual',
        mime: 'Application/PDF; charset=binary',
      }),
    );
    expect(pdf).toContain('data-testid="visual-manual-page"');
    expect(pdf).toContain('From the document you added');
    expect(pdf).toContain('Page 12');
    expect(pdf).toContain('/api/documents/doc%2F1/file#page=12');

    const html = wrap(
      createElement(ManualPage, {
        documentId: 'doc-2',
        page: 1,
        title: 'Web page',
        mime: 'text/html',
      }),
    );
    expect(html).toBe('');
    const epub = wrap(
      createElement(ManualPage, {
        documentId: 'doc-3',
        page: 1,
        title: 'Book',
        mime: 'application/epub+zip',
      }),
    );
    expect(epub).toBe('');
  });

  it('renders compare expected/own aliases and uses the slider by default in Arabic', () => {
    const html = wrap(
      createElement(Compare, {
        expected: { uploadId: 'expected-1', alt: 'Expected result' },
        own: { uploadId: 'own-1', alt: 'My attempt' },
        locale: 'ar',
      }),
      'ar',
    );
    expect(html).toContain('data-testid="visual-compare"');
    expect(html).toContain('data-mode="slider"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('/api/uploads/expected-1');
    expect(html).toContain('/api/uploads/own-1');
    expect(html).toContain('المتوقع');
    expect(html).toContain('صورتك');
    expect(html).toContain('aria-label="موضع المقارنة"');
    expect(html).toContain('type="range"');
  });

  it('renders comparison side by side and returns nothing when one side is missing', () => {
    const side = wrap(
      createElement(Compare, {
        before: { src: 'https://example.invalid/before.png', label: 'Before' },
        after: 'after-upload',
        mode: 'side',
      }),
    );
    expect(side).toContain('data-mode="side_by_side"');
    expect(side).toContain('https://example.invalid/before.png');
    expect(side).toContain('/api/uploads/after-upload');
    expect(side).toContain('after-upload');

    expect(
      wrap(
        createElement(Compare, {
          before: 'before-upload',
          mode: 'slider',
        }),
      ),
    ).toBe('');
  });

  it('renders a failed illustration card as an explanation without showing the upload image', () => {
    const budget = wrap(
      createElement(VisualCard, {
        visual: baseVisual({
          kind: 'illustration',
          status: 'failed',
          uploadId: 'hidden-upload',
          errorCode: 'budget_reached',
          label: 'Hands turning valve',
        }),
      }),
    );
    expect(budget).not.toContain('<img');
    expect(budget).not.toContain('/api/uploads/hidden-upload');
    expect(budget).toContain('spending limit');

    const checkFailed = wrap(
      createElement(VisualCard, {
        visual: baseVisual({
          kind: 'illustration',
          status: 'failed',
          uploadId: 'hidden-upload-2',
          errorCode: 'check_failed',
          label: 'Hands turning valve',
        }),
      }),
    );
    expect(checkFailed).not.toContain('<img');
    expect(checkFailed).not.toContain('/api/uploads/hidden-upload-2');
    expect(checkFailed).toContain('not shown');
  });

  it('renders malformed diagram and non-PDF manual specs as failures without crashing', () => {
    const brokenDiagram = wrap(
      createElement(VisualCard, {
        visual: baseVisual({
          kind: 'diagram',
          spec: { type: 'sequence', boxes: [] },
        }),
      }),
    );
    expect(brokenDiagram).toContain('data-testid="visual-card-diagram"');
    expect(brokenDiagram).not.toContain('data-testid="visual-diagram"');
    expect(brokenDiagram).not.toContain('role="img"');

    const nonPdf = wrap(
      createElement(VisualCard, {
        visual: baseVisual({
          kind: 'manual_page',
          spec: {
            documentId: 'doc-1',
            page: 3,
            title: 'HTML page',
            mime: 'text/html',
          },
        }),
      }),
    );
    expect(nonPdf).not.toContain('<iframe');
    expect(nonPdf).not.toContain('visual-manual-page');
  });

  it('renders a ready tool picture without a request button and hides request when read-only', () => {
    const ready = wrap(
      createElement(ToolPicture, {
        projectId: 'project-1',
        toolKey: 'spanner',
        toolName: 'Adjustable spanner',
        initialVisual: baseVisual({
          id: 'tool-visual',
          projectId: null,
          guideId: null,
          stepKey: null,
          kind: 'illustration',
          uploadId: 'tool-upload',
          label: 'Adjustable spanner',
          nameKey: 'tool:spanner|adjustable spanner',
          spec: { brief: 'A spanner.', alt: 'Adjustable spanner' },
        }),
      }),
    );
    expect(ready).toContain('data-testid="tool-picture-spanner"');
    expect(ready).toContain('AI illustration, not your exact model');
    expect(ready).toContain('/api/uploads/tool-upload');
    expect(ready).not.toContain('data-testid="tool-picture-request-spanner"');

    const readOnlyMissing = wrap(
      createElement(ToolPicture, {
        projectId: 'project-1',
        toolKey: 'spanner',
        toolName: 'Adjustable spanner',
        readOnly: true,
      }),
    );
    expect(readOnlyMissing).toContain('data-testid="tool-picture-spanner"');
    expect(readOnlyMissing).not.toContain(
      'data-testid="tool-picture-request-spanner"',
    );
  });

  it('shows the budget explanation instead of an illustration when the daily limit stops a tool picture', () => {
    const html = wrap(
      createElement(ToolPicture, {
        projectId: 'project-1',
        toolKey: 'spanner',
        toolName: 'Adjustable spanner',
        initialVisual: baseVisual({
          id: 'tool-visual',
          projectId: null,
          kind: 'illustration',
          status: 'failed',
          uploadId: null,
          errorCode: 'budget_reached',
          spec: { brief: 'A spanner.', alt: 'Adjustable spanner' },
        }),
      }),
    );
    expect(html).not.toContain('<img');
    expect(html).toContain('spending limit');
    expect(html).toContain('data-testid="tool-picture-request-spanner"');
  });
});
