import { describe, expect, it } from 'vitest';
import { scanClaims } from '@/modules/claims/scan';
import {
  normalizeIllustrationCheck,
  validateDiagramSpec,
  type DiagramSpec,
} from '@/modules/visuals/types';

describe('senior visuals fix attempt 2 edge cases', () => {
  it('requires an explicit no-text answer even when match and safety are confirmed', () => {
    const check = normalizeIllustrationCheck({ matches: true, safe: true });
    expect(check.ok).toBe(false);
  });

  it('rejects conflicting boolean aliases in an illustration check', () => {
    expect(
      normalizeIllustrationCheck({
        matches: true,
        match: false,
        safe: true,
        hasText: false,
      }).ok,
    ).toBe(false);
    expect(
      normalizeIllustrationCheck({
        matches: true,
        safe: true,
        hasText: false,
        contains_text: true,
      }).ok,
    ).toBe(false);
  });

  it('rejects an unsourced number in braces in a compare reason', () => {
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
      reason: 'Tighten to {{25 Nm}}',
    };
    const result = validateDiagramSpec(compare, []);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((issue) => issue.code === 'unsourced_number'),
    ).toBe(true);
  });

  it('finds a bare lowercase voltage and accepts it when the same value is allowed', () => {
    expect(scanClaims('Connect 230v', []).map((hit) => hit.kind)).toEqual([
      'electrical',
    ]);
    expect(
      scanClaims('Connect 230v', [{ value: 230, unit: 'V', source: 'user' }]),
    ).toEqual([]);
  });

  it('does not treat case-distinct unknown units as the same unit', () => {
    const dimension: DiagramSpec = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'cap',
          label: 'Capacitance',
          value: 470,
          unit: 'MF',
          source: { kind: 'fact', id: 'f1' },
        },
      ],
    };
    const result = validateDiagramSpec(dimension, [
      { id: 'f1', kind: 'fact', value: 470, unit: 'mF' },
    ]);
    expect(result.ok).toBe(false);
  });
});
