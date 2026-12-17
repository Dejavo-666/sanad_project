import { describe, expect, it } from 'vitest';
import {
  MAX_ANNOTATED_MARKS,
  buildToolPictureNameKey,
  diagramSpecSchema,
  normalizeIllustrationCheck,
  photoMarkSchema,
  sanitizePhotoMarks,
  validateDiagramSpec,
  visualsIllustrateJobPayloadSchema,
  visualsPlanJobPayloadSchema,
  type DiagramSpec,
} from '@/modules/visuals/types';

function flowWithLabel(label: string): DiagramSpec {
  return {
    type: 'flow',
    direction: 'horizontal',
    nodes: [
      { id: 'a', label, kind: 'source' },
      { id: 'b', label: 'Outlet', kind: 'outlet' },
    ],
    edges: [{ from: 'a', to: 'b', kind: 'water' }],
  };
}

describe('senior visuals types and validation edge cases', () => {
  it('rejects non-finite, out-of-range, inverted and wrong-length photo boxes', () => {
    const invalidBoxes: unknown[] = [
      null,
      'not-a-box',
      [100, 100, 400],
      [100, 100, 400, 400, 500],
      [Number.NaN, 100, 400, 400],
      [100, 100, Number.POSITIVE_INFINITY, 400],
      [-0.1, 100, 400, 400],
      [100, -0.1, 400, 400],
      [100, 100, 1000.1, 400],
      [100, 100, 400, 1000.1],
      [400, 100, 400, 400],
      [100, 400, 400, 400],
      [500, 100, 100, 400],
      [100, 500, 400, 100],
      [0, 0, 1000, 1000],
      [0, 0, 949, 1000],
      [100, 100, 222.4, 222.4],
    ];
    for (const box of invalidBoxes) {
      expect(
        photoMarkSchema.safeParse({ label: 'Part', box, kind: 'part' })
          .success,
        `box ${JSON.stringify(box)}`,
      ).toBe(false);
    }
  });

  it('accepts the exact minimum and maximum photo box area boundaries', () => {
    // 100 * 150 / 1,000,000 = 1.5%
    expect(
      photoMarkSchema.safeParse({
        label: 'Edge',
        box: [100, 100, 250, 200],
        kind: 'look_here',
      }).success,
    ).toBe(true);
    // 900 * 1000 / 1,000,000 = 90%
    expect(
      photoMarkSchema.safeParse({
        label: 'Large',
        box: [0, 0, 900, 1000],
        kind: 'danger',
      }).success,
    ).toBe(true);
    // Just outside both boundaries.
    expect(
      photoMarkSchema.safeParse({
        label: 'Too small',
        box: [100, 100, 249.99, 200],
        kind: 'part',
      }).success,
    ).toBe(false);
    expect(
      photoMarkSchema.safeParse({
        label: 'Too large',
        box: [0, 0, 900.01, 1000],
        kind: 'danger',
      }).success,
    ).toBe(false);
  });

  it('sanitizes mixed number forms and mark kinds, dropping bad entries and keeping at most six', () => {
    const marks = sanitizePhotoMarks([
      {
        label: '  الصمام  ',
        box: ['١٠٠', '۱۰۰', '٢٥٠٫٥', '４００'],
        kind: 'Look Here',
      },
      { label: '   ', box: [100, 100, 400, 400], kind: 'part' },
      { label: 'Zero width', box: [100, 300, 100, 400], kind: 'part' },
      { label: 'Look', box: [100, 100, 400, 400], kind: 'look-here' },
      { label: 'Direction', box: [200, 200, 500, 500], kind: 'DIRECTION' },
      { label: 'Danger', box: [300, 300, 700, 700], kind: 'danger' },
      { label: 'Six', box: [400, 400, 800, 800], kind: 'part' },
      { label: 'Seven', box: [500, 500, 800, 800], kind: 'part' },
      { label: 'Eight', box: [600, 600, 900, 900], kind: 'part' },
    ]);
    expect(marks).toHaveLength(MAX_ANNOTATED_MARKS);
    expect(marks.map((mark) => mark.label)).toEqual([
      'الصمام',
      'Look',
      'Direction',
      'Danger',
      'Six',
      'Seven',
    ]);
    expect(marks[0]?.box).toEqual([100, 100, 250.5, 400]);
    expect(marks[0]?.kind).toBe('look_here');
  });

  it('rejects an unsourced torque number inside a label', () => {
    const result = validateDiagramSpec(flowWithLabel('Tighten to 25 Nm'), []);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === 'unsourced_number')).toBe(
      true,
    );
  });

  it('rejects an unsourced number hidden inside fact braces in a diagram label', () => {
    // Diagram labels are rendered as plain text, never resolved as {{fact:...}}.
    const result = validateDiagramSpec(flowWithLabel('Tighten to {{25 Nm}}'), []);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === 'unsourced_number')).toBe(
      true,
    );
  });

  it('rejects an unsourced lowercase 230v voltage in a diagram label', () => {
    const result = validateDiagramSpec(flowWithLabel('Connect 230v'), []);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === 'unsourced_number')).toBe(
      true,
    );
  });

  it('accepts a dimension sourced from a fact with the same value and unit written with Arabic digits and aliases', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'width',
          label: 'Width',
          value: 2.5,
          unit: 'mm',
          source: { kind: 'measurement', id: 'm1' },
        },
      ],
    };
    expect(
      validateDiagramSpec(dimension, {
        measurements: [{ id: 'm1', value: '٢٫٥', unit: 'مم' }],
      }).ok,
    ).toBe(true);
  });

  it('accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V)', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'voltage',
          label: 'Voltage',
          value: 230,
          unit: 'V',
          source: { kind: 'fact', id: 'f1' },
        },
      ],
    };
    const result = validateDiagramSpec(dimension, [
      { id: 'f1', kind: 'fact', value: 0.23, unit: 'kV' },
    ]);
    expect(result.ok).toBe(true);
  });

  it('accepts a dimension side whose exact source unit is outside the claim scanner list (µF)', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'cap',
          label: 'Capacitance',
          value: 470,
          unit: 'µF',
          source: { kind: 'fact', id: 'f1' },
        },
      ],
    };
    const result = validateDiagramSpec(dimension, [
      { id: 'f1', kind: 'fact', value: 470, unit: 'µF' },
    ]);
    expect(result.ok).toBe(true);
  });

  it('accepts a dimension source unit written as uF when the fact uses µF', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'cap',
          label: 'Capacitance',
          value: 470,
          unit: 'uF',
          source: { kind: 'fact', id: 'f1' },
        },
      ],
    };
    const result = validateDiagramSpec(dimension, [
      { id: 'f1', kind: 'fact', value: 470, unit: 'µF' },
    ]);
    expect(result.ok).toBe(true);
  });

  it('rejects a dimension side whose value does not match its source', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'circle',
      sides: [
        {
          id: 'diameter',
          label: 'Diameter',
          value: 31,
          unit: 'mm',
          source: { kind: 'fact', id: 'f1' },
        },
      ],
    };
    const result = validateDiagramSpec(dimension, [
      { id: 'f1', kind: 'fact', value: 30, unit: 'mm' },
    ]);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((issue) => issue.code === 'source_value_mismatch'),
    ).toBe(true);
  });

  it('ignores unverified facts as diagram sources', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'width',
          label: 'Width',
          value: 40,
          unit: 'mm',
          source: { kind: 'fact', id: 'f1' },
        },
      ],
    };
    const result = validateDiagramSpec(dimension, {
      facts: [{ id: 'f1', value: '40', unit: 'mm', verified: false }],
    });
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === 'unknown_source')).toBe(
      true,
    );
  });

  it('validates dimensions nested inside compare diagrams', () => {
    const compare: DiagramSpec = {
      type: 'compare',
      right: {
        type: 'dimension',
        shape: 'rectangle',
        sides: [
          {
            id: 'r',
            label: 'Width',
            value: 10,
            unit: 'mm',
            source: { kind: 'fact', id: 'f1' },
          },
        ],
      },
      wrong: {
        type: 'dimension',
        shape: 'rectangle',
        sides: [
          {
            id: 'w',
            label: 'Width',
            value: 12,
            unit: 'mm',
            source: { kind: 'fact', id: 'f1' },
          },
        ],
      },
      reason: 'Use the measured width only.',
    };
    const result = validateDiagramSpec(compare, [
      { id: 'f1', kind: 'fact', value: 10, unit: 'mm' },
    ]);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.path === 'wrong.sides[0]')).toBe(
      true,
    );
  });

  it('keeps DiagramSpec limits: labels up to 40 characters, 12 nodes, 10 parts and 3-6 sequence boxes', () => {
    expect(
      diagramSpecSchema.safeParse(flowWithLabel('a'.repeat(41))).success,
    ).toBe(false);
    expect(
      diagramSpecSchema.safeParse(
        flowWithLabel('a'.repeat(40)),
      ).success,
    ).toBe(true);

    const thirteenNodes = {
      type: 'flow' as const,
      direction: 'horizontal' as const,
      nodes: Array.from({ length: 13 }, (_, index) => ({
        id: `n${index}`,
        label: `Node ${index}`,
        kind: 'part' as const,
      })),
      edges: [],
    };
    expect(diagramSpecSchema.safeParse(thirteenNodes).success).toBe(false);

    const elevenParts = {
      type: 'assembly' as const,
      axis: 'horizontal' as const,
      parts: Array.from({ length: 11 }, (_, index) => ({
        id: `p${index}`,
        label: `Part ${index}`,
        shape: 'bolt' as const,
      })),
    };
    expect(diagramSpecSchema.safeParse(elevenParts).success).toBe(false);

    const twoBoxes = {
      type: 'sequence' as const,
      boxes: [
        { id: 'a', label: 'One' },
        { id: 'b', label: 'Two' },
      ],
    };
    expect(diagramSpecSchema.safeParse(twoBoxes).success).toBe(false);
  });

  it('does not treat an illustration check missing safety and text confirmation as passed', () => {
    const check = normalizeIllustrationCheck({ matches: true });
    expect(check.ok).toBe(false);
  });

  it('does not treat a non-boolean hasText answer as "no text"', () => {
    const check = normalizeIllustrationCheck({
      ok: true,
      matches: true,
      safe: true,
      hasText: 'yes',
    });
    expect(check.ok).toBe(false);
  });

  it('accepts an illustration check only when match, safety and no text are confirmed', () => {
    expect(
      normalizeIllustrationCheck({
        matches: true,
        safe: true,
        hasText: false,
        reason: 'ok',
      }),
    ).toMatchObject({ ok: true, matches: true, safe: true, hasText: false });
    expect(
      normalizeIllustrationCheck({
        good: true,
        match: true,
        isSafe: true,
        contains_text: false,
      }).ok,
    ).toBe(true);
    expect(
      normalizeIllustrationCheck({
        matches: true,
        safe: true,
        hasText: false,
        unsafe: true,
      }).ok,
    ).toBe(false);
    expect(normalizeIllustrationCheck({ reason: 'refused' }).ok).toBe(false);
    expect(normalizeIllustrationCheck(null).ok).toBe(false);
  });

  it('keys shared tool pictures by trimmed lowercase key and collapsed name', () => {
    expect(
      buildToolPictureNameKey('  Adjustable  Spanner ', '  Adjustable   Spanner '),
    ).toBe('tool:adjustable_spanner|adjustable spanner');
    expect(buildToolPictureNameKey('flat_screwdriver', 'Flat screwdriver')).not.toBe(
      buildToolPictureNameKey('adjustable_spanner', 'Adjustable spanner'),
    );
    expect(buildToolPictureNameKey('ملف', 'مفك')).not.toBe(
      buildToolPictureNameKey('ملف', 'كماشة'),
    );
  });

  it('validates job and request payload shapes', () => {
    expect(
      visualsPlanJobPayloadSchema.safeParse({
        projectId: 'p1',
        guideId: 'g1',
        mode: 'initial',
      }).success,
    ).toBe(true);
    expect(
      visualsPlanJobPayloadSchema.safeParse({
        projectId: 'p1',
        guideId: 'g1',
        extra: true,
      }).success,
    ).toBe(false);
    expect(
      visualsIllustrateJobPayloadSchema.safeParse({ visualId: 'v1' }).success,
    ).toBe(true);
    expect(
      visualsIllustrateJobPayloadSchema.safeParse({
        toolKey: 'spanner',
        toolName: 'Adjustable spanner',
      }).success,
    ).toBe(true);
    expect(visualsIllustrateJobPayloadSchema.safeParse({}).success).toBe(false);
    expect(
      visualsIllustrateJobPayloadSchema.safeParse({ toolKey: 'spanner' }).success,
    ).toBe(false);
  });
});
