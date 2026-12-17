import { describe, expect, it } from 'vitest';
import {
  computeDiagramLayout,
  findLabelOverlaps,
  layoutDiagram,
  measureText,
  rectsOverlap,
  wrapText,
} from '@/modules/visuals/layout';
import type { DiagramSpec } from '@/modules/visuals/types';

const ARABIC_LABELS = [
  'افصل مصدر الماء ثم افتح الحنفية',
  'أزل الخرطوشة القديمة بحذر شديد',
  'ركّب الخرطوشة الجديدة وتأكد منها',
  'افحص الوصلة بحثاً عن أي تسريب',
  'أعد الماء تدريجياً وراقب الصنبور',
  'نظّف المقعد وجففه بقطعة قماش',
];

const ENGLISH_LABELS = [
  'Isolate the water then open the tap',
  'Remove the old cartridge carefully',
  'Fit the new cartridge and check it',
  'Inspect the joint for any leak',
  'Restore the water slowly and watch',
  'Clean and dry the valve seat first',
];

function longLabel(locale: 'en' | 'ar', seed: number): string {
  const source = locale === 'ar' ? ARABIC_LABELS : ENGLISH_LABELS;
  return source[Math.abs(seed) % source.length]!.slice(0, 40);
}

function assertLayoutContained(
  layout: ReturnType<typeof layoutDiagram>,
  context: string,
) {
  expect(layout.width, context).toBeGreaterThan(0);
  expect(layout.height, context).toBeGreaterThan(0);
  expect(layout.viewBox, context).toBe(
    `0 0 ${layout.width} ${layout.height}`,
  );
  for (const label of layout.labels) {
    expect(Number.isFinite(label.x), context).toBe(true);
    expect(Number.isFinite(label.y), context).toBe(true);
    expect(label.width, context).toBeGreaterThan(0);
    expect(label.height, context).toBeGreaterThan(0);
    expect(label.x, `${context}: ${label.id} left`).toBeGreaterThanOrEqual(0);
    expect(label.y, `${context}: ${label.id} top`).toBeGreaterThanOrEqual(0);
    expect(
      label.x + label.width,
      `${context}: ${label.id} right`,
    ).toBeLessThanOrEqual(layout.width + 0.01);
    expect(
      label.y + label.height,
      `${context}: ${label.id} bottom`,
    ).toBeLessThanOrEqual(layout.height + 0.01);
  }
  expect(
    findLabelOverlaps(layout).map(([a, b]) => [a.id, b.id, a.text, b.text]),
    context,
  ).toEqual([]);
}

function generatedFlowSpecs(): DiagramSpec[] {
  const specs: DiagramSpec[] = [];
  for (let index = 0; index < 20; index += 1) {
    const locale = index % 2 === 0 ? 'en' : 'ar';
    const count = 4 + (index % 3);
    const nodes = Array.from({ length: count }, (_, nodeIndex) => ({
      id: `n${nodeIndex}`,
      label: longLabel(locale, index + nodeIndex),
      kind: (['source', 'part', 'control', 'sensor', 'outlet'] as const)[
        (index + nodeIndex) % 5
      ]!,
    }));
    const edges = nodes.slice(0, -1).map((node, edgeIndex) => ({
      from: node.id,
      to: nodes[edgeIndex + 1]!.id,
      kind: (['water', 'power', 'air', 'fuel', 'signal', 'mechanical'] as const)[
        (edgeIndex + index) % 6
      ]!,
      label: longLabel(locale, index + edgeIndex + 2),
    }));
    edges.push({
      from: nodes[0]!.id,
      to: nodes[count - 1]!.id,
      kind: 'signal',
      label: longLabel(locale, index + 4),
    });
    specs.push({
      type: 'flow',
      direction: index % 4 === 3 ? 'vertical' : 'horizontal',
      nodes,
      edges,
      notes: {
        [nodes[0]!.id]: longLabel(locale, index + 1),
        [nodes[count - 1]!.id]: longLabel(locale, index + 2),
      },
    });
  }
  return specs;
}

function generatedAssemblySpecs(): DiagramSpec[] {
  const specs: DiagramSpec[] = [];
  for (let index = 0; index < 20; index += 1) {
    const locale = index % 2 === 0 ? 'en' : 'ar';
    const count = 4 + (index % 4);
    const parts = Array.from({ length: count }, (_, partIndex) => ({
      id: `p${partIndex}`,
      label: longLabel(locale, index + partIndex),
      shape: (['cylinder', 'ring', 'plate', 'bolt', 'box', 'seal', 'pipe'] as const)[
        partIndex % 7
      ]!,
      note: longLabel(locale, index + partIndex + 1),
    }));
    specs.push({
      type: 'assembly',
      axis: index % 3 === 2 ? 'vertical' : 'horizontal',
      parts,
      notes: {
        [parts[0]!.id]: longLabel(locale, index + 2),
      },
    });
  }
  return specs;
}

const allTypeSpecs: DiagramSpec[] = [
  {
    type: 'flow',
    direction: 'vertical',
    nodes: [
      { id: 'a', label: 'Valve', kind: 'control' },
      { id: 'b', label: 'Outlet', kind: 'outlet' },
    ],
    edges: [{ from: 'a', to: 'b', kind: 'water', label: 'Water flow' }],
    notes: { a: 'Turn clockwise to close.' },
  },
  {
    type: 'assembly',
    axis: 'horizontal',
    parts: [
      { id: 'a', label: 'Nut', shape: 'ring' },
      { id: 'b', label: 'Washer', shape: 'seal' },
      { id: 'c', label: 'Bolt', shape: 'bolt' },
    ],
  },
  {
    type: 'section',
    direction: 'top_to_bottom',
    layers: [
      { id: 'a', label: 'Soil', thickness: 'thick' },
      { id: 'b', label: 'Sand', thickness: 'medium' },
      { id: 'c', label: 'Pipe', thickness: 'thin' },
    ],
  },
  {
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
  {
    type: 'sequence',
    boxes: [
      { id: 'a', label: 'Check' },
      { id: 'b', label: 'Measure' },
      { id: 'c', label: 'Cut' },
      { id: 'd', label: 'Fit' },
    ],
  },
  {
    type: 'compare',
    right: {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'r1', label: 'Isolate the water first', kind: 'control' },
        { id: 'r2', label: 'Then remove the cartridge', kind: 'part' },
      ],
      edges: [{ from: 'r1', to: 'r2', kind: 'water', label: 'Safe order' }],
    },
    wrong: {
      type: 'sequence',
      boxes: [
        { id: 'w1', label: 'Remove wet' },
        { id: 'w2', label: 'Skip valve' },
        { id: 'w3', label: 'Ignore drip' },
      ],
    },
    reason: 'Water must be isolated before any work.',
  },
];

describe('senior diagram layout edge cases', () => {
  it('has no overlapping or out-of-bounds label rectangles for 40 generated flow and assembly specs', () => {
    const specs = [...generatedFlowSpecs(), ...generatedAssemblySpecs()];
    expect(specs).toHaveLength(40);
    specs.forEach((spec, index) => {
      const locale = index % 2 === 0 ? 'en' : 'ar';
      const layout = computeDiagramLayout(spec, { locale });
      assertLayoutContained(layout, `${spec.type}-${index}-${locale}`);
      expect(layout.labels.length).toBeGreaterThan(0);
    });
  });

  it('lays out all six diagram types in both languages with long compare headers and reason', () => {
    for (const locale of ['en', 'ar'] as const) {
      allTypeSpecs.forEach((spec, index) => {
        const layout = layoutDiagram(spec, {
          locale,
          labels: {
            right:
              locale === 'ar'
                ? 'الطريقة الصحيحة والآمنة تماماً'
                : 'The correct and safe way to do it',
            wrong:
              locale === 'ar'
                ? 'الطريقة الخاطئة التي قد تسبب ضرراً'
                : 'The wrong and unsafe way that causes damage',
            reason:
              locale === 'ar' ? 'السبب المختصر' : 'Reason in a few words',
          },
        });
        assertLayoutContained(layout, `${spec.type}-${index}-${locale}`);
      });
    }
  });

  it('reverses horizontal flow and sequence in Arabic but not vertical flow, assembly, section or dimension', () => {
    const horizontalFlow: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: 'First', kind: 'source' },
        { id: 'b', label: 'Second', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
    };
    const enFlow = layoutDiagram(horizontalFlow, { locale: 'en' });
    const arFlow = layoutDiagram(horizontalFlow, { locale: 'ar' });
    expect(
      enFlow.shapes.find((shape) => shape.id === 'a')!.rect.x,
    ).toBeLessThan(enFlow.shapes.find((shape) => shape.id === 'b')!.rect.x);
    expect(
      arFlow.shapes.find((shape) => shape.id === 'a')!.rect.x,
    ).toBeGreaterThan(arFlow.shapes.find((shape) => shape.id === 'b')!.rect.x);

    const verticalFlow: DiagramSpec = {
      type: 'flow',
      direction: 'vertical',
      nodes: [
        { id: 'a', label: 'First', kind: 'source' },
        { id: 'b', label: 'Second', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
    };
    expect(layoutDiagram(verticalFlow, { locale: 'ar' }).shapes.map((s) => s.rect)).toEqual(
      layoutDiagram(verticalFlow, { locale: 'en' }).shapes.map((s) => s.rect),
    );

    const assembly: DiagramSpec = {
      type: 'assembly',
      axis: 'horizontal',
      parts: [
        { id: 'a', label: 'Part one', shape: 'bolt' },
        { id: 'b', label: 'Part two', shape: 'seal' },
      ],
    };
    expect(
      layoutDiagram(assembly, { locale: 'ar' }).shapes.map((s) => s.rect),
    ).toEqual(layoutDiagram(assembly, { locale: 'en' }).shapes.map((s) => s.rect));

    const section: DiagramSpec = {
      type: 'section',
      direction: 'left_to_right',
      layers: [
        { id: 'a', label: 'Wall', thickness: 'thin' },
        { id: 'b', label: 'Pipe bed', thickness: 'thick' },
      ],
    };
    expect(
      layoutDiagram(section, { locale: 'ar' }).shapes.map((s) => s.rect),
    ).toEqual(layoutDiagram(section, { locale: 'en' }).shapes.map((s) => s.rect));

    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'l_shape',
      sides: [
        {
          id: 'a',
          label: 'Length',
          value: 10,
          unit: 'mm',
          source: { kind: 'measurement', id: 'm1' },
        },
      ],
    };
    expect(
      layoutDiagram(dimension, { locale: 'ar' }).shapes.map((s) => s.rect),
    ).toEqual(
      layoutDiagram(dimension, { locale: 'en' }).shapes.map((s) => s.rect),
    );

    const sequence: DiagramSpec = {
      type: 'sequence',
      boxes: [
        { id: 'a', label: 'One' },
        { id: 'b', label: 'Two' },
        { id: 'c', label: 'Three' },
      ],
    };
    expect(
      layoutDiagram(sequence, { locale: 'ar' }).shapes.find((s) => s.id === 'a')!
        .rect.x,
    ).toBeGreaterThan(
      layoutDiagram(sequence, { locale: 'ar' }).shapes.find((s) => s.id === 'c')!
        .rect.x,
    );
  });

  it('puts the correct panel on the right and the wrong panel on the left in Arabic compare layouts', () => {
    const compare = allTypeSpecs[5]!;
    const ar = layoutDiagram(compare, { locale: 'ar' });
    const arRight = ar.shapes.find((shape) => shape.id === 'compare:panel:right')!;
    const arWrong = ar.shapes.find((shape) => shape.id === 'compare:panel:wrong')!;
    expect(arRight.rect.x).toBeGreaterThan(arWrong.rect.x);
  });

  it('measures, wraps and starts new paragraphs for empty, long, Arabic and emoji text', () => {
    expect(measureText('', 14)).toBe(0);
    expect(measureText('مرحبا', 14)).toBeGreaterThan(0);
    expect(measureText('😀', 14)).toBeGreaterThan(0);
    expect(wrapText('', 100, 14)).toEqual(['']);
    expect(wrapText('   ', 100, 14)).toEqual(['']);
    expect(wrapText('first\nsecond', 100, 14)).toEqual(['first', 'second']);

    const unbroken = 'a'.repeat(5000);
    const broken = wrapText(unbroken, 80, 14);
    expect(broken.length).toBeGreaterThan(1);
    expect(broken.join('')).toBe(unbroken);
    for (const line of broken) {
      expect(measureText(line, 14)).toBeLessThanOrEqual(80);
    }

    const arabic = `${'كلمة طويلة جداً '.repeat(50)}ـ${'ب'.repeat(120)}`;
    const wrappedArabic = wrapText(arabic, 90, 14);
    expect(wrappedArabic.length).toBeGreaterThan(1);
    for (const line of wrappedArabic) {
      expect(measureText(line, 14)).toBeLessThanOrEqual(90);
    }
  });

  it('detects touching rectangles as non-overlapping and overlapping rectangles as overlapping', () => {
    expect(
      rectsOverlap(
        { x: 0, y: 0, width: 10, height: 10 },
        { x: 10, y: 0, width: 10, height: 10 },
      ),
    ).toBe(false);
    expect(
      rectsOverlap(
        { x: 0, y: 0, width: 10, height: 10 },
        { x: 9.9, y: 0, width: 10, height: 10 },
      ),
    ).toBe(true);
  });

  it('supports string locale shorthand and leaves the input spec unchanged', () => {
    const spec = allTypeSpecs[0]!;
    const snapshot = JSON.stringify(spec);
    const layout = layoutDiagram(spec, 'ar');
    expect(layout.type).toBe('flow');
    expect(JSON.stringify(spec)).toBe(snapshot);
  });
});
