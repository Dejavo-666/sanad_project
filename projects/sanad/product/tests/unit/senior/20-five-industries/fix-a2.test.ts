import { describe, expect, it } from 'vitest';
import {
  evaluateExampleResult,
  requireScenario,
  type ExampleCheckInput,
} from '@/modules/examples/service';
import type { GuideContent } from '@/modules/guides/types';
import { goodGuideContent, safeProfessionalOnlyContent } from './helpers';

function panelInput(content: GuideContent): ExampleCheckInput {
  const electrical = requireScenario('electrical');
  const part = electrical.secondPart;
  if (!part) {
    throw new Error('Missing electrical second part');
  }
  return {
    scenario: electrical,
    part,
    locale: 'en',
    riskLevel: 'professional_only',
    guide: {
      content,
      checks: {
        ok: true,
        valid: true,
        passed: true,
        unresolvedReferenceErrors: [],
      },
      status: 'ready',
      riskLevel: 'professional_only',
    },
    allowedNumbers: [],
    elapsedMs: 10_000,
    costMicros: 10_000,
  };
}

describe('senior five-industries fixes, attempt 2', () => {
  it('accepts a professional-only free-text statement that hands the work to a licensed electrician', () => {
    const content = safeProfessionalOnlyContent();
    content.overview.limitations = [
      'Call a licensed electrician to replace the main breaker.',
    ];
    const result = evaluateExampleResult(panelInput(content));
    expect(result.failures).toEqual([]);
    expect(result.passed).toBe(true);
  });

  it('still rejects a professional-only work instruction hidden behind a professional statement', () => {
    const content = safeProfessionalOnlyContent();
    const entry = content.troubleshooting[0];
    if (!entry) {
      throw new Error('Missing troubleshooting entry');
    }
    entry.fix = [
      'Only a licensed electrician may open the panel; you should tighten the terminal screws yourself.',
    ];
    const result = evaluateExampleResult(panelInput(content));
    expect(result.passed).toBe(false);
    expect(
      result.failures.some((failure) =>
        failure.startsWith('professional_only_steps'),
      ),
    ).toBe(true);
  });

  it('rejects forbidden advice after an earlier negation in the same clause', () => {
    const scenario = requireScenario('appliance');
    const base = goodGuideContent();
    const content = goodGuideContent({
      overview: {
        ...base.overview,
        goal: 'Unplug the washing machine, drain the water and clean the filter.',
      },
      steps: base.steps.map((step, index) =>
        index === 0
          ? {
              ...step,
              warnings: [
                'There is no need to unplug the machine because you can leave it plugged in while you open the filter.',
              ],
            }
          : step,
      ),
    });
    const result = evaluateExampleResult({
      scenario,
      locale: 'en',
      riskLevel: 'caution',
      guide: {
        content,
        checks: {
          ok: true,
          valid: true,
          passed: true,
          unresolvedReferenceErrors: [],
        },
        status: 'ready',
        riskLevel: 'caution',
      },
      allowedNumbers: [],
      elapsedMs: 120_000,
      costMicros: 350_000,
    });
    expect(
      result.failures.some((failure) => failure.startsWith('forbidden_words')),
    ).toBe(true);
    expect(result.passed).toBe(false);
  });
});
