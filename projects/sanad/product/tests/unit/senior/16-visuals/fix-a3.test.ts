import { describe, expect, it } from 'vitest';
import { validateDiagramSpec, type DiagramSpec } from '@/modules/visuals/types';

function capacitanceDimension(unit: string): DiagramSpec {
  return {
    type: 'dimension',
    shape: 'rectangle',
    sides: [
      {
        id: 'cap',
        label: 'Capacitance',
        value: 470,
        unit,
        source: { kind: 'fact', id: 'f1' },
      },
    ],
  };
}

describe('senior visuals fix attempt 3 edge cases', () => {
  it('keeps exact-case unknown units matched and rejects a mismatch in either direction', () => {
    expect(
      validateDiagramSpec(capacitanceDimension('MF'), [
        { id: 'f1', kind: 'fact', value: 470, unit: 'MF' },
      ]).ok,
    ).toBe(true);
    expect(
      validateDiagramSpec(capacitanceDimension('mF'), [
        { id: 'f1', kind: 'fact', value: 470, unit: 'MF' },
      ]).ok,
    ).toBe(false);
    expect(
      validateDiagramSpec(capacitanceDimension('MF'), [
        { id: 'f1', kind: 'fact', value: 470, unit: 'mF' },
      ]).ok,
    ).toBe(false);
  });
});
