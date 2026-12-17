import { describe, expect, it } from 'vitest';
import {
  normalizeDiagramSources,
  validateDiagramSpec,
  type DiagramSpec,
} from '@/modules/visuals/types';

function dimension(value: number, unit: string): DiagramSpec {
  return {
    type: 'dimension',
    shape: 'rectangle',
    sides: [
      {
        id: 'value',
        label: 'Value',
        value,
        unit,
        source: { kind: 'fact', id: 'f1' },
      },
    ],
  };
}

describe('senior visuals fix attempt 4 edge cases', () => {
  it('keeps all object-form allowed numbers with their source kinds and normalized units', () => {
    expect(
      normalizeDiagramSources({
        allowed: [
          { value: 25, unit: 'Nm', source: 'fact' },
          { value: 230, unit: 'Ｖ', source: 'user' },
          { value: 1.5, unit: 'bar', source: 'calculated' },
        ],
      }),
    ).toEqual([
      { id: 'allowed-0', kind: 'fact', value: 25, unit: 'Nm' },
      { id: 'allowed-1', kind: 'measurement', value: 230, unit: 'V' },
      { id: 'allowed-2', kind: 'calculation', value: 1.5, unit: 'bar' },
    ]);
  });

  it('normalizes full-width and zero-width units on the source side as well as the diagram side', () => {
    expect(
      validateDiagramSpec(dimension(230, 'V'), [
        { id: 'f1', kind: 'fact', value: 230, unit: 'Ｖ' },
      ]).ok,
    ).toBe(true);
    expect(
      validateDiagramSpec(dimension(230, 'V'), [
        { id: 'f1', kind: 'fact', value: 230, unit: 'V\u200d' },
      ]).ok,
    ).toBe(true);
    expect(
      validateDiagramSpec(dimension(230, 'Ｖ\u200b'), [
        { id: 'f1', kind: 'fact', value: 230, unit: 'V' },
      ]).ok,
    ).toBe(true);
  });

  it('still keeps case-sensitive unknown units distinct after removing invisible characters', () => {
    const mismatch = validateDiagramSpec(dimension(470, 'M\u200bF'), [
      { id: 'f1', kind: 'fact', value: 470, unit: 'mF' },
    ]);
    expect(mismatch.ok).toBe(false);
    expect(
      mismatch.issues.some((issue) => issue.code === 'source_value_mismatch'),
    ).toBe(true);
    expect(
      validateDiagramSpec(dimension(470, 'MF'), [
        { id: 'f1', kind: 'fact', value: 470, unit: 'M\u200bF' },
      ]).ok,
    ).toBe(true);
  });
});
