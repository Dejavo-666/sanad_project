import { describe, expect, it } from 'vitest';
import {
  MAX_ANNOTATED_MARKS,
  diagramSpecSchema,
  photoMarkSchema,
  photoMarksSchema,
  sanitizePhotoMarks,
  validateDiagramClaims,
  validateDiagramSpec,
  type DiagramSpec,
  type PhotoMark,
} from '@/modules/visuals/types';
import { scanClaims } from '@/modules/claims/scan';

const validBox = [100, 100, 400, 400] as [number, number, number, number];

describe('visual types and photo marks', () => {
  it('re-exports DiagramSpec and diagramSpecSchema from types.ts', () => {
    const flow: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: 'Start', kind: 'source' },
        { id: 'b', label: 'Finish', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
    };
    expect(diagramSpecSchema.safeParse(flow).success).toBe(true);
    expect(photoMarkSchema.safeParse({
      label: 'Valve',
      box: validBox,
      kind: 'part',
    }).success).toBe(true);
  });

  it('refuses bad boxes: out of range, upside down, too small and too large', () => {
    const cases: Array<[number, number, number, number]> = [
      [-1, 100, 400, 400],
      [100, 100, 1001, 400],
      [400, 100, 100, 400],
      [100, 400, 400, 100],
      [100, 100, 400, 100],
      [100, 100, 110, 110], // 0.01% of picture
      [0, 0, 1000, 950], // 95% of picture
    ];
    for (const box of cases) {
      const parsed = photoMarkSchema.safeParse({
        label: 'Bad',
        box,
        kind: 'part',
      });
      expect(parsed.success, JSON.stringify(box)).toBe(false);
    }
    expect(
      photoMarkSchema.safeParse({
        label: 'Tiny edge accepted boundary is still below 1.5%',
        box: [100, 100, 222, 222],
        kind: 'part',
      }).success,
    ).toBe(false);
    // area = 0.015 * 1,000,000 exactly (100 * 150)
    expect(
      photoMarkSchema.safeParse({
        label: 'Minimum area',
        box: [100, 100, 250, 200],
        kind: 'look_here',
      }).success,
    ).toBe(true);
    // area = 0.9 * 1,000,000 exactly (900 * 1000)
    expect(
      photoMarkSchema.safeParse({
        label: 'Maximum area',
        box: [0, 0, 900, 1000],
        kind: 'danger',
      }).success,
    ).toBe(true);
  });

  it('sanitizes mixed good and bad AI marks and keeps at most 6', () => {
    const raw = [
      { label: 'الجزء الرئيسي', box: [100, 100, 400, 400], kind: 'part' },
      { label: 'Outside', box: [100, 100, 1200, 400], kind: 'part' },
      { label: 'Upside down', box: [400, 100, 100, 400], kind: 'part' },
      { label: 'Look', box: [0, 0, 500, 500], kind: 'look-here' },
      { label: 'Direction', box: [200, 200, 500, 500], kind: 'direction' },
      { label: 'Danger', box: [300, 100, 600, 500], kind: 'danger' },
      { label: 'Second valid', box: [100, 500, 400, 800], kind: 'part' },
      { label: 'Seventh valid', box: [500, 500, 800, 800], kind: 'part' },
    ];
    const marks = sanitizePhotoMarks(raw);
    expect(marks).toHaveLength(MAX_ANNOTATED_MARKS);
    expect(marks.map((mark) => mark.label)).toEqual([
      'الجزء الرئيسي',
      'Look',
      'Direction',
      'Danger',
      'Second valid',
      'Seventh valid',
    ]);
    expect(marks[1]?.kind).toBe('look_here');
    expect(photoMarksSchema.safeParse(marks).success).toBe(true);
  });

  it('refuses a dimension number without a source and accepts a sourced one', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'width',
          label: 'Width',
          value: 25,
          unit: 'Nm',
          source: { kind: 'fact', id: 'fact-1' },
        },
      ],
    };
    const sources = [
      { id: 'fact-1', kind: 'fact' as const, value: 25, unit: 'Nm' },
    ];
    expect(validateDiagramSpec(dimension, sources).ok).toBe(true);
    expect(validateDiagramSpec(dimension, []).ok).toBe(false);
    expect(
      validateDiagramSpec(dimension, [
        { id: 'other', kind: 'fact', value: 25, unit: 'Nm' },
      ]).ok,
    ).toBe(false);
    expect(
      validateDiagramSpec(dimension, [
        { id: 'fact-1', kind: 'fact', value: 30, unit: 'Nm' },
      ]).ok,
    ).toBe(false);
    expect(
      validateDiagramSpec(dimension, {
        facts: [{ id: 'fact-1', value: '25', unit: 'Nm', verified: true }],
      }).ok,
    ).toBe(true);
  });

  it('refuses unsourced critical numbers in labels, notes and compare reasons', () => {
    const flowWithNumber: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: 'Tighten to 25 Nm', kind: 'source' },
        { id: 'b', label: 'End', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water' }],
    };
    const result = validateDiagramClaims(flowWithNumber, []);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.code === 'unsourced_number')).toBe(true);
    expect(scanClaims('25 Nm', [])).toHaveLength(1);
    expect(
      validateDiagramClaims(flowWithNumber, [
        { id: 'f1', kind: 'fact', value: 25, unit: 'Nm' },
      ]).ok,
    ).toBe(true);
    expect(
      validateDiagramClaims(flowWithNumber, [
        { value: 25, unit: 'Nm', source: 'fact' },
      ]).ok,
    ).toBe(true);

    const compare: DiagramSpec = {
      type: 'compare',
      right: {
        type: 'sequence',
        boxes: [
          { id: 'r1', label: 'Start' },
          { id: 'r2', label: 'Middle' },
          { id: 'r3', label: 'End' },
        ],
      },
      wrong: {
        type: 'sequence',
        boxes: [
          { id: 'w1', label: 'Start' },
          { id: 'w2', label: 'Middle' },
          { id: 'w3', label: 'End' },
        ],
      },
      reason: 'Use 10 bar only.',
    };
    const compareResult = validateDiagramSpec(compare, []);
    expect(compareResult.ok).toBe(false);
    expect(compareResult.issues.some((issue) => issue.path === 'reason')).toBe(true);
  });

  it('accepts marks with Arabic labels and all four mark kinds', () => {
    const marks: PhotoMark[] = [
      { label: 'الصمام', box: [100, 100, 400, 400], kind: 'part' },
      { label: 'انظر هنا', box: [200, 200, 500, 500], kind: 'look_here' },
      { label: 'خطر', box: [300, 300, 700, 700], kind: 'danger' },
      { label: 'اتجاه', box: [400, 400, 800, 800], kind: 'direction' },
    ];
    expect(photoMarksSchema.safeParse(marks).success).toBe(true);
  });
});
