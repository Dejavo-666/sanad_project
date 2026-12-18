import { describe, expect, it } from 'vitest';
import categoriesJson from '../../../../content/categories.json';
import {
  allowedNumbersFromScenarioText,
  getExamplesForCategory,
  getScenario,
  listScenarios,
  localizeScenarioText,
  normalizeExampleKey,
  requireScenario,
  scenarioAnswersText,
  scenarioDescriptionWithAnswers,
} from '@/modules/examples/service';
import { evaluateRules } from '@/modules/safety/rules';
import { riskLevelRank } from '@/modules/safety/types';

const EXPECTED_KEYS = [
  'car',
  'plumbing',
  'appliance',
  'electrical',
  'irrigation',
];

function catchError(fn: () => unknown): unknown {
  let caught: unknown = null;
  try {
    fn();
  } catch (error) {
    caught = error;
  }
  return caught;
}

describe('senior five-industries scenarios', () => {
  it('keeps the five launch examples in the brief categories and expected risk levels', () => {
    const scenarios = listScenarios();
    expect(scenarios.map((scenario) => scenario.id)).toEqual(EXPECTED_KEYS);
    const categories = categoriesJson as Array<{
      slug: string;
      parentSlug?: string | null;
    }>;
    const topLevel = new Set(
      categories
        .filter((category) => category.parentSlug === null || category.parentSlug === undefined)
        .map((category) => category.slug),
    );
    for (const scenario of scenarios) {
      expect(topLevel.has(scenario.category), scenario.id).toBe(true);
      expect(scenario.title.en.trim().length, scenario.id).toBeGreaterThan(0);
      expect(scenario.title.ar.trim().length, scenario.id).toBeGreaterThan(0);
      expect(scenario.description.en.trim().length, scenario.id).toBeGreaterThan(0);
      expect(scenario.description.ar.trim().length, scenario.id).toBeGreaterThan(0);
      expect(scenario.expectedQuestions.length, scenario.id).toBeGreaterThan(0);
    }
    expect(getScenario('car')?.expectedRiskLevel).toBe('high');
    expect(['low', 'caution']).toContain(
      getScenario('plumbing')?.expectedRiskLevel,
    );
    expect(getScenario('appliance')?.expectedRiskLevel).toBe('caution');
    expect(getScenario('electrical')?.expectedRiskLevel).toBe('high');
    expect(getScenario('electrical')?.secondPart?.expectedRiskLevel).toBe(
      'professional_only',
    );
    expect(getScenario('irrigation')?.expectedRiskLevel).toBe('low');
  });

  it('keeps the brief key details of every example in both languages', () => {
    const car = requireScenario('car');
    expect(car.description.en).toContain('2015 Toyota Corolla');
    expect(car.description.en.toLowerCase()).toContain('front brake pads');
    expect(car.description.ar).toContain('تويوتا كورولا');
    expect(car.description.ar).toContain('2015');

    const plumbing = requireScenario('plumbing');
    expect(plumbing.description.en).toContain('20 mm PPR');
    expect(plumbing.description.en.toLowerCase()).toContain('kitchen sink');
    expect(plumbing.description.ar).toContain('20 مم');
    expect(plumbing.description.ar).toContain('PPR');
    expect(plumbing.description.ar).toContain('حوض المطبخ');

    const appliance = requireScenario('appliance');
    expect(appliance.description.en).toContain('Bosch Series 4');
    expect(appliance.description.en.toLowerCase()).toContain('does not drain');
    expect(appliance.description.ar).toContain('Bosch Series 4');
    expect(appliance.description.ar).toContain('الغسالة');
    expect(appliance.description.ar).toContain('الماء');

    const electrical = requireScenario('electrical');
    expect(electrical.description.en.toLowerCase()).toContain('wall socket');
    expect(electrical.description.en.toLowerCase()).toContain('isolated circuit');
    expect(electrical.description.ar).toContain('مقبس');
    expect(electrical.description.ar).toContain('معزولة');
    expect(electrical.secondPart?.description.en.toLowerCase()).toContain(
      'main breaker panel',
    );
    expect(electrical.secondPart?.description.ar).toContain('لوحة القواطع');

    const irrigation = requireScenario('irrigation');
    expect(irrigation.description.en).toContain('5,000 m²');
    expect(irrigation.description.en).toContain('olive');
    expect(irrigation.description.en).toContain('Mafraq');
    expect(irrigation.description.en).toContain('Jordan');
    expect(irrigation.description.ar).toContain('5,000');
    expect(irrigation.description.ar).toContain('زيتون');
    expect(irrigation.description.ar).toContain('المفرق');
    expect(irrigation.description.ar).toContain('الأردن');
  });

  it('keeps scenario ids unique and only expected examples carry repeat, design and panel data', () => {
    const scenarios = listScenarios();
    const ids = scenarios.map((scenario) => scenario.id);
    const panelIds = scenarios
      .map((scenario) => scenario.secondPart?.id)
      .filter((id): id is string => typeof id === 'string');
    expect(new Set([...ids, ...panelIds]).size).toBe(ids.length + panelIds.length);

    for (const scenario of scenarios) {
      for (const document of scenario.documents) {
        expect(document.title.trim().length, scenario.id).toBeGreaterThan(0);
        expect(document.url.startsWith('https://'), scenario.id).toBe(true);
      }
      expect(scenario.repeatDescription !== undefined, scenario.id).toBe(
        scenario.id === 'plumbing' || scenario.id === 'appliance',
      );
      expect(scenario.secondPart !== undefined, scenario.id).toBe(
        scenario.id === 'electrical',
      );
      expect(scenario.farmDesign !== undefined, scenario.id).toBe(
        scenario.id === 'irrigation',
      );
      if (scenario.secondPart) {
        expect(scenario.secondPart.mustNotContain.en.length).toBeGreaterThan(0);
        expect(scenario.secondPart.mustNotContain.ar.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps the fixed safety rules at or above every expected scenario risk level in both languages', () => {
    const cases = listScenarios().flatMap((scenario) => {
      const entries = [
        {
          id: scenario.id,
          locale: 'en' as const,
          text: `${scenario.title.en}\n${scenario.description.en}`,
          expected: scenario.expectedRiskLevel,
        },
        {
          id: scenario.id,
          locale: 'ar' as const,
          text: `${scenario.title.ar}\n${scenario.description.ar}`,
          expected: scenario.expectedRiskLevel,
        },
      ];
      if (scenario.secondPart) {
        entries.push(
          {
            id: scenario.secondPart.id ?? `${scenario.id}_second`,
            locale: 'en' as const,
            text: `${scenario.secondPart.title.en}\n${scenario.secondPart.description.en}`,
            expected: scenario.secondPart.expectedRiskLevel,
          },
          {
            id: scenario.secondPart.id ?? `${scenario.id}_second`,
            locale: 'ar' as const,
            text: `${scenario.secondPart.title.ar}\n${scenario.secondPart.description.ar}`,
            expected: scenario.secondPart.expectedRiskLevel,
          },
        );
      }
      return entries;
    });
    const failures: string[] = [];
    for (const item of cases) {
      const evaluation = evaluateRules(item.text);
      if (riskLevelRank(evaluation.level) < riskLevelRank(item.expected)) {
        failures.push(
          `${item.id} (${item.locale}): ${evaluation.level} is below ${item.expected}; matched ${evaluation.matchedRuleIds.join(', ') || '(none)'}`,
        );
      }
    }
    expect(failures).toEqual([]);
  });

  it('keeps the irrigation example out of the confined-space well rule in both languages', () => {
    const irrigation = requireScenario('irrigation');
    for (const locale of ['en', 'ar'] as const) {
      const evaluation = evaluateRules(
        `${irrigation.title[locale]}\n${irrigation.description[locale]}`,
      );
      expect(evaluation.matchedRuleIds, locale).not.toContain(
        'confined_spaces_wells_tanks',
      );
      expect(riskLevelRank(evaluation.level), locale).toBeLessThan(
        riskLevelRank('professional_only'),
      );
    }
  });

  it('normalizes keys and rejects unknown, blank and non-string lookup keys safely', () => {
    expect(getScenario(' CAR ')?.id).toBe('car');
    expect(getScenario('missing')).toBeNull();
    expect(getScenario(null as unknown as string)).toBeNull();
    expect(getScenario(42 as unknown as string)).toBeNull();

    const missing = catchError(() => requireScenario('missing'));
    expect(missing).toMatchObject({
      code: 'not_found',
      status: 404,
      details: { detail: 'example_not_found' },
    });
    expect(() => requireScenario('unknown-key')).toThrow();

    const longKey = 'x'.repeat(5000);
    const tooLong = catchError(() => requireScenario(longKey));
    expect(tooLong).toMatchObject({ code: 'not_found', status: 404 });
    const details = (tooLong as { details?: { key?: string } }).details;
    expect(details?.key?.length ?? 0).toBeLessThanOrEqual(100);

    expect(() => normalizeExampleKey('   ')).toThrow();
    expect(() => normalizeExampleKey(null as unknown as string)).toThrow();
    expect(catchError(() => requireScenario('  '))).toMatchObject({
      code: 'bad_request',
      status: 400,
    });

    expect(getExamplesForCategory('  ELECTRICAL ').map((item) => item.id)).toEqual([
      'electrical',
    ]);
    expect(getExamplesForCategory('automotive-brakes')).toEqual([]);
    expect(getExamplesForCategory('')).toEqual([]);
    expect(getExamplesForCategory(undefined as unknown as string)).toEqual([]);
  });

  it('localizes with fallback and builds repeat and answer text', () => {
    expect(localizeScenarioText({ en: '  Hello ', ar: '  مرحبا ' }, 'en')).toBe(
      'Hello',
    );
    expect(localizeScenarioText({ en: '  Hello ', ar: '  مرحبا ' }, 'ar')).toBe(
      'مرحبا',
    );
    expect(localizeScenarioText({ en: '', ar: 'عربي' }, 'en')).toBe('عربي');
    expect(localizeScenarioText({ en: 'English', ar: '' }, 'ar')).toBe(
      'English',
    );

    const plumbing = requireScenario('plumbing');
    const normal = scenarioDescriptionWithAnswers(plumbing, 'en');
    expect(normal).toContain(plumbing.description.en);
    const firstQuestion = plumbing.expectedQuestions[0];
    expect(firstQuestion).toBeDefined();
    if (firstQuestion) {
      expect(normal).toContain(firstQuestion.question.en);
      expect(normal).toContain(firstQuestion.answer.en);
      expect(scenarioAnswersText(plumbing, 'en')).toContain(
        firstQuestion.answer.en,
      );
      expect(scenarioAnswersText(plumbing, 'ar')).toContain(
        firstQuestion.answer.ar,
      );
    }

    const repeatDescription = plumbing.repeatDescription;
    expect(repeatDescription).toBeDefined();
    if (repeatDescription) {
      const repeat = scenarioDescriptionWithAnswers(plumbing, 'en', {
        repeat: true,
      });
      expect(repeat).toContain(repeatDescription.en);
      expect(scenarioDescriptionWithAnswers(plumbing, 'ar', { repeat: true })).toContain(
        repeatDescription.ar,
      );
    }
    const car = requireScenario('car');
    expect(scenarioDescriptionWithAnswers(car, 'en', { repeat: true })).toContain(
      car.description.en,
    );
  });

  it('extracts the user-provided sizes from the scenario answers in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      const allowed = allowedNumbersFromScenarioText(
        requireScenario('plumbing'),
        locale,
      );
      expect(allowed, locale).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 20, unit: 'mm', source: 'user' }),
        ]),
      );
    }
  });
});
