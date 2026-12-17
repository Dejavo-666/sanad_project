import { describe, expect, it } from 'vitest';
import {
  computeDiagramLayout,
  findLabelOverlaps,
  layoutDiagram,
  measureText,
  rectsOverlap,
  wrapText,
  type DiagramLayout,
} from '@/modules/visuals/layout';
import type { DiagramSpec } from '@/modules/visuals/types';

function longLabel(locale: 'en' | 'ar', seed: number): string {
  if (locale === 'ar') {
    const labels = [
      'افصل مصدر الماء ثم افتح الحنفية',
      'أزل الخرطوشة القديمة بحذر',
      'ركب الخرطوشة الجديدة وتأكد',
      'افحص الوصلة بحثاً عن أي تسريب',
      'أعد الماء تدريجياً وراقب',
    ];
    return labels[seed % labels.length]!.slice(0, 40);
  }
  const labels = [
    'Isolate the water then open the tap',
    'Remove the old cartridge carefully',
    'Fit the new cartridge and check',
    'Inspect the joint for any leak',
    'Restore the water slowly and watch',
  ];
  return labels[seed % labels.length]!.slice(0, 40);
}

function generatedFlowSpecs(): DiagramSpec[] {
  const specs: DiagramSpec[] = [];
  for (let index = 0; index < 15; index += 1) {
    const locale = index % 2 === 0 ? 'en' : 'ar';
    const nodes = Array.from({ length: 4 + (index % 3) }, (_, nodeIndex) => ({
      id: `n${nodeIndex}`,
      label: longLabel(locale, index + nodeIndex),
      kind: (['source', 'part', 'control', 'sensor', 'outlet'] as const)[
        (nodeIndex + index) % 5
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
    // Add a branch edge with a long label to crowd the layout.
    if (nodes.length >= 4) {
      edges.push({
        from: nodes[0]!.id,
        to: nodes[3]!.id,
        kind: 'signal',
        label: longLabel(locale, index + 4),
      });
    }
    specs.push({
      type: 'flow',
      direction: index % 4 === 3 ? 'vertical' : 'horizontal',
      nodes,
      edges,
      notes: {
        [nodes[0]!.id]: longLabel(locale, index + 1),
      },
    });
  }
  return specs;
}

function generatedAssemblySpecs(): DiagramSpec[] {
  const specs: DiagramSpec[] = [];
  for (let index = 0; index < 15; index += 1) {
    const locale = index % 2 === 0 ? 'en' : 'ar';
    const parts = Array.from({ length: 4 + (index % 4) }, (_, partIndex) => ({
      id: `p${partIndex}`,
      label: longLabel(locale, index + partIndex),
      shape: (
        ['cylinder', 'ring', 'plate', 'bolt', 'box', 'seal', 'pipe'] as const
      )[partIndex % 7]!,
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

function assertNoOverlap(layout: DiagramLayout, context: string) {
  expect(layout.labels.length, context).toBeGreaterThan(0);
  for (const label of layout.labels) {
    expect(Number.isFinite(label.x), context).toBe(true);
    expect(Number.isFinite(label.y), context).toBe(true);
    expect(label.width, context).toBeGreaterThan(0);
    expect(label.height, context).toBeGreaterThan(0);
  }
  const overlaps = findLabelOverlaps(layout);
  expect(
    overlaps.map(([a, b]) => [a.id, b.id, a.rect, b.rect]),
    context,
  ).toEqual([]);
  for (let first = 0; first < layout.labels.length; first += 1) {
    for (let second = first + 1; second < layout.labels.length; second += 1) {
      expect(
        rectsOverlap(layout.labels[first]!.rect, layout.labels[second]!.rect),
        `${context}: ${layout.labels[first]!.id} vs ${layout.labels[second]!.id}`,
      ).toBe(false);
    }
  }
}

describe('diagram layout', () => {
  it('measures and wraps long Arabic and English labels', () => {
    expect(measureText('Hello', 14)).toBeGreaterThan(0);
    expect(measureText('مرحبا', 14)).toBeGreaterThan(0);
    const lines = wrapText('كلمة طويلة جداً في تسمية عربية للاختبار ', 100, 14);
    expect(lines.length).toBeGreaterThan(1);
    const unbroken = wrapText('abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz', 80, 14);
    expect(unbroken.length).toBeGreaterThan(1);
    expect(unbroken.join('')).toBe('abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz');
  });

  it('has no overlapping label rectangles for 30 generated flow and assembly specs', () => {
    const specs = [...generatedFlowSpecs(), ...generatedAssemblySpecs()];
    expect(specs).toHaveLength(30);
    specs.forEach((spec, index) => {
      const locale = index % 2 === 0 ? 'en' : 'ar';
      const layout = computeDiagramLayout(spec, { locale });
      assertNoOverlap(layout, `${spec.type}-${index}-${locale}`);
    });
  });

  it('turns horizontal flow and sequence in Arabic but never mirrors assembly, section or dimension', () => {
    const flow: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: 'First', kind: 'source' },
        { id: 'b', label: 'Second', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
    };
    const enFlow = layoutDiagram(flow, { locale: 'en' });
    const arFlow = layoutDiagram(flow, { locale: 'ar' });
    const enA = enFlow.shapes.find((shape) => shape.id === 'a')!;
    const enB = enFlow.shapes.find((shape) => shape.id === 'b')!;
    const arA = arFlow.shapes.find((shape) => shape.id === 'a')!;
    const arB = arFlow.shapes.find((shape) => shape.id === 'b')!;
    expect(enA.rect.x).toBeLessThan(enB.rect.x);
    expect(arA.rect.x).toBeGreaterThan(arB.rect.x);

    const assembly: DiagramSpec = {
      type: 'assembly',
      axis: 'horizontal',
      parts: [
        { id: 'a', label: 'Part one', shape: 'bolt' },
        { id: 'b', label: 'Part two', shape: 'seal' },
      ],
    };
    const enAssembly = layoutDiagram(assembly, { locale: 'en' });
    const arAssembly = layoutDiagram(assembly, { locale: 'ar' });
    expect(
      arAssembly.shapes.map((shape) => shape.rect),
    ).toEqual(enAssembly.shapes.map((shape) => shape.rect));

    const section: DiagramSpec = {
      type: 'section',
      direction: 'left_to_right',
      layers: [
        { id: 'a', label: 'Wall', thickness: 'thin' },
        { id: 'b', label: 'Pipe bed', thickness: 'thick' },
      ],
    };
    expect(layoutDiagram(section, { locale: 'ar' }).shapes.map((s) => s.rect)).toEqual(
      layoutDiagram(section, { locale: 'en' }).shapes.map((s) => s.rect),
    );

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
    ).toEqual(layoutDiagram(dimension, { locale: 'en' }).shapes.map((s) => s.rect));

    const sequence: DiagramSpec = {
      type: 'sequence',
      boxes: [
        { id: 'a', label: 'One' },
        { id: 'b', label: 'Two' },
        { id: 'c', label: 'Three' },
      ],
    };
    const enSeq = layoutDiagram(sequence, { locale: 'en' });
    const arSeq = layoutDiagram(sequence, { locale: 'ar' });
    expect(
      enSeq.shapes.find((s) => s.id === 'a')!.rect.x,
    ).toBeLessThan(enSeq.shapes.find((s) => s.id === 'c')!.rect.x);
    expect(
      arSeq.shapes.find((s) => s.id === 'a')!.rect.x,
    ).toBeGreaterThan(arSeq.shapes.find((s) => s.id === 'c')!.rect.x);
  });

  it('lays out all six diagram types in both languages without label overlap', () => {
    const specs: DiagramSpec[] = [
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
          type: 'sequence',
          boxes: [
            { id: 'r1', label: 'Isolate first' },
            { id: 'r2', label: 'Then remove' },
            { id: 'r3', label: 'Then test' },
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
        reason: 'Water must be isolated before any work.',
      },
    ];
    for (const locale of ['en', 'ar'] as const) {
      specs.forEach((spec) => {
        const layout = layoutDiagram(spec, {
          locale,
          labels: {
            right: locale === 'ar' ? 'الصحيح' : 'Right',
            wrong: locale === 'ar' ? 'الخطأ' : 'Wrong',
            reason: locale === 'ar' ? 'السبب' : 'Reason',
          },
        });
        assertNoOverlap(layout, `${spec.type}-${locale}`);
        expect(layout.width).toBeGreaterThan(0);
        expect(layout.height).toBeGreaterThan(0);
      });
    }
  });

  it('points each dimension marker at the side it measures, by edge or by list order', () => {
    function rectangle(heightEdge?: 'left'): DiagramSpec {
      return {
        type: 'dimension',
        shape: 'rectangle',
        sides: [
          {
            id: 'w',
            label: 'Width',
            value: 40,
            unit: 'cm',
            source: { kind: 'measurement', id: 'm1' },
          },
          {
            id: 'h',
            label: 'Height',
            value: 25,
            unit: 'cm',
            source: { kind: 'measurement', id: 'm2' },
            ...(heightEdge ? { edge: heightEdge } : {}),
          },
        ],
      };
    }

    const byOrder = layoutDiagram(rectangle(), { locale: 'en' });
    const shape = byOrder.shapes[0]!.rect;
    const middleY = shape.y + shape.height / 2;
    expect(byOrder.markers[0]).toMatchObject({ x: shape.x + shape.width / 2, y: shape.y + 6 });
    expect(byOrder.markers[1]).toMatchObject({ x: shape.x + shape.width - 6, y: middleY });

    const byEdge = layoutDiagram(rectangle('left'), { locale: 'en' });
    const edgeShape = byEdge.shapes[0]!.rect;
    expect(byEdge.markers[1]).toMatchObject({
      x: edgeShape.x + 6,
      y: edgeShape.y + edgeShape.height / 2,
    });

    for (const spec of [rectangle(), rectangle('left')]) {
      expect(layoutDiagram(spec, { locale: 'ar' }).markers).toEqual(
        layoutDiagram(spec, { locale: 'en' }).markers,
      );
    }
  });
});
