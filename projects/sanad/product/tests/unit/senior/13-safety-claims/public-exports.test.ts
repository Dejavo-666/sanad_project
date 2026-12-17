import { describe, expect, it } from 'vitest';

describe('senior safety module exports', () => {
  it('exports the risk level helpers from the pure rules module', async () => {
    const rulesModule = (await import('@/modules/safety/rules')) as unknown as Record<
      string,
      unknown
    >;
    expect(typeof rulesModule.maxRiskLevel).toBe('function');
    expect(typeof rulesModule.riskLevelRank).toBe('function');
  });
});
