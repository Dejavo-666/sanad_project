import { describe, expect, it } from 'vitest';
import {
  normalizeDiagramSources,
  validateDiagramSpec,
  type DiagramSpec,
} from '@/modules/visuals/types';

function dimensionWithUnit(unit: string): DiagramSpec {
  return {
    type: 'dimension',
    shape: 'rectangle',
    sides: [
      {
        id: 'voltage',
        label: 'Voltage',
        value: 230,
        unit,
        source: { kind: 'fact', id: 'f1' },
      },
    ],
  };
}

function twoNodeFlow(label: string, edgeLabel?: string): DiagramSpec {
  return {
    type: 'flow',
    direction: 'horizontal',
    nodes: [
      { id: 'a', label, kind: 'source' },
      { id: 'b', label: 'Outlet', kind: 'outlet' },
    ],
    edges: [
      { from: 'a', to: 'b', kind: 'water', ...(edgeLabel ? { label: edgeLabel } : {}) },
    ],
  };
}

describe('senior visuals fresh validation edge cases', () => {
  it('keeps allowed numbers supplied in the object form of diagram sources', () => {
    const allowed = [{ value: 25, unit: 'Nm', source: 'fact' as const }];
    expect(normalizeDiagramSources({ allowed })).toHaveLength(1);
    const result = validateDiagramSpec(
      twoNodeFlow('Tighten to 25 Nm'),
      { allowed },
    );
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it('treats a full-width Latin unit as the same unit as its NFKC form', () => {
    const sources = [
      { id: 'f1', kind: 'fact' as const, value: 230, unit: 'V' },
    ];
    expect(validateDiagramSpec(dimensionWithUnit('Ｖ'), sources).ok).toBe(true);
  });

  it('ignores a zero-width space inside a unit', () => {
    const sources = [
      { id: 'f1', kind: 'fact' as const, value: 230, unit: 'V' },
    ];
    expect(
      validateDiagramSpec(dimensionWithUnit('V\u200b'), sources).ok,
    ).toBe(true);
  });

  it('accepts a dimension sourced from a calculation written with Arabic digits and a decimal comma', () => {
    const spec: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'pressure',
          label: 'Pressure',
          value: 1.5,
          unit: 'bar',
          source: { kind: 'calculation', id: 'calc-1' },
        },
      ],
    };
    const result = validateDiagramSpec(spec, {
      calculations: [
        { id: 'calc-1', value: '١٫٥', unit: ' بار ' },
        { id: 'calc-2', value: '1,5', unit: 'bar' },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it('accepts a sourced label number written with Arabic-Indic digits', () => {
    const result = validateDiagramSpec(twoNodeFlow('اربط إلى ٢٥ Nm'), {
      facts: [{ id: 'f1', value: '٢٥', unit: 'Nm' }],
    });
    expect(result.ok).toBe(true);
  });

  it('refuses unsourced numbers in flow edges, assembly notes, section layers and sequence boxes', () => {
    const cases: Array<{ label: string; spec: DiagramSpec; path: string }> = [
      {
        label: 'flow edge',
        spec: twoNodeFlow('Valve', 'Use 10 bar'),
        path: 'edges[0].label',
      },
      {
        label: 'assembly note',
        spec: {
          type: 'assembly',
          axis: 'horizontal',
          parts: [
            { id: 'p1', label: 'Bolt', shape: 'bolt', note: 'Tighten to 25 Nm' },
            { id: 'p2', label: 'Washer', shape: 'seal' },
          ],
        },
        path: 'parts[0].note',
      },
      {
        label: 'section layer',
        spec: {
          type: 'section',
          direction: 'top_to_bottom',
          layers: [
            { id: 'l1', label: 'Pipe 10 bar', thickness: 'thick' },
            { id: 'l2', label: 'Soil', thickness: 'medium' },
          ],
        },
        path: 'layers[0].label',
      },
      {
        label: 'sequence box',
        spec: {
          type: 'sequence',
          boxes: [
            { id: 'b1', label: 'Check 230 V' },
            { id: 'b2', label: 'Do it' },
            { id: 'b3', label: 'Test' },
          ],
        },
        path: 'boxes[0].label',
      },
    ];
    for (const item of cases) {
      const result = validateDiagramSpec(item.spec, []);
      expect(result.ok, item.label).toBe(false);
      expect(
        result.issues.some(
          (issue) =>
            issue.code === 'unsourced_number' && issue.path === item.path,
        ),
        item.label,
      ).toBe(true);
    }
  });

  it('refuses an unsourced number in a dimension side label even when the side source is valid', () => {
    const spec: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'width',
          label: 'Tighten to 25 Nm',
          value: 12,
          unit: 'mm',
          source: { kind: 'measurement', id: 'm1' },
        },
      ],
    };
    const result = validateDiagramSpec(spec, [
      { id: 'm1', kind: 'measurement', value: 12, unit: 'mm' },
    ]);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some(
        (issue) =>
          issue.code === 'unsourced_number' &&
          issue.path === 'sides[0].label',
      ),
    ).toBe(true);
  });

  it('refuses unsourced numbers in compare nested labels and compare notes', () => {
    const spec: DiagramSpec = {
      type: 'compare',
      right: {
        type: 'sequence',
        boxes: [
          { id: 'r1', label: 'Check 10 bar' },
          { id: 'r2', label: 'Then fit' },
          { id: 'r3', label: 'Test' },
        ],
      },
      wrong: {
        type: 'sequence',
        boxes: [
          { id: 'w1', label: 'Start' },
          { id: 'w2', label: 'Skip' },
          { id: 'w3', label: 'Ignore' },
        ],
      },
      reason: 'Wrong order hides problems.',
      notes: { r1: 'Tighten to 25 Nm' },
    };
    const result = validateDiagramSpec(spec, []);
    expect(result.ok).toBe(false);
    const paths = result.issues
      .filter((issue) => issue.code === 'unsourced_number')
      .map((issue) => issue.path);
    expect(paths).toContain('right.boxes[0].label');
    expect(paths).toContain('notes.r1');
  });

  it('reports invalid_spec instead of throwing for a malformed diagram', () => {
    const result = validateDiagramSpec(
      { type: 'flow', direction: 'horizontal', nodes: [], edges: [] },
      [],
    );
    expect(result.ok).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
    expect(result.issues.every((issue) => issue.code === 'invalid_spec')).toBe(
      true,
    );
    expect(result.errors).toEqual(result.issues);
  });
});
