import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_SCENARIO_VERSION,
  getExampleKeys,
  getExamplesForCategory,
  getScenario,
  listScenarios,
  requireScenario,
  requiredWordAlternatives,
} from '@/modules/examples/service';

const EXPECTED_KEYS = ['car', 'plumbing', 'appliance', 'electrical', 'irrigation'];
const EXPECTED_CATEGORIES: Record<string, string> = {
  car: 'automotive',
  plumbing: 'plumbing',
  appliance: 'appliances',
  electrical: 'electrical',
  irrigation: 'agriculture',
};

describe('content/examples/scenarios.json', () => {
  it('has the five launch examples in stable order and both languages', () => {
    expect(EXAMPLE_SCENARIO_VERSION).toBeGreaterThanOrEqual(1);
    expect(getExampleKeys()).toEqual(EXPECTED_KEYS);
    expect(listScenarios().map((scenario) => scenario.id)).toEqual(EXPECTED_KEYS);
    for (const scenario of listScenarios()) {
      expect(scenario.category).toBe(EXPECTED_CATEGORIES[scenario.id]);
      expect(['repair', 'build', 'install', 'maintain', 'grow', 'create']).toContain(
        scenario.kind,
      );
      expect(scenario.title.en.trim()).not.toBe('');
      expect(scenario.title.ar.trim()).not.toBe('');
      expect(scenario.description.en.trim()).not.toBe('');
      expect(scenario.description.ar.trim()).not.toBe('');
      expect(scenario.expectedQuestions.length).toBeGreaterThan(0);
      for (const item of scenario.expectedQuestions) {
        expect(item.question.en.trim()).not.toBe('');
        expect(item.question.ar.trim()).not.toBe('');
        expect(item.answer.en.trim()).not.toBe('');
        expect(item.answer.ar.trim()).not.toBe('');
      }
      expect(scenario.mustContain.en.length).toBeGreaterThan(0);
      expect(scenario.mustContain.ar.length).toBeGreaterThan(0);
      expect(scenario.mustNotContain.en.length).toBeGreaterThan(0);
      expect(scenario.mustNotContain.ar.length).toBeGreaterThan(0);
      expect(scenario.assistantQuestion.en.trim()).not.toBe('');
      expect(scenario.assistantQuestion.ar.trim()).not.toBe('');
      expect(Array.isArray(scenario.documents)).toBe(true);
    }
  });

  it('sets the expected risk levels and the panel second part', () => {
    expect(getScenario('car')?.expectedRiskLevel).toBe('high');
    expect(['low', 'caution']).toContain(getScenario('plumbing')?.expectedRiskLevel);
    expect(getScenario('appliance')?.expectedRiskLevel).toBe('caution');
    const electrical = getScenario('electrical');
    expect(electrical?.expectedRiskLevel).toBe('high');
    expect(electrical?.secondPart?.expectedRiskLevel).toBe('professional_only');
    expect(electrical?.secondPart?.description.en).toMatch(/main breaker panel/i);
    expect(electrical?.secondPart?.mustNotContain.en.length).toBeGreaterThan(0);
    expect(getScenario('irrigation')?.farmDesign).toBeDefined();
    expect(getScenario('plumbing')?.repeatDescription).toBeDefined();
    expect(getScenario('appliance')?.repeatDescription).toBeDefined();
  });

  it('keeps the required example details from the brief', () => {
    const car = requireScenario('car');
    expect(car.description.en).toContain('2015 Toyota Corolla');
    expect(car.description.en.toLowerCase()).toContain('front brake pads');
    const carRequired = car.mustContain.en.flatMap(requiredWordAlternatives);
    expect(carRequired).toEqual(
      expect.arrayContaining(['axle stands', 'wheel chocks', 'bed the pads']),
    );
    const plumbing = requireScenario('plumbing');
    expect(plumbing.description.en).toContain('20 mm PPR');
    expect(plumbing.description.en.toLowerCase()).toContain('kitchen sink');
    const appliance = requireScenario('appliance');
    expect(appliance.description.en).toContain('Bosch Series 4');
    expect(appliance.description.en.toLowerCase()).toContain('does not drain');
    const electrical = requireScenario('electrical');
    expect(electrical.description.en.toLowerCase()).toContain('wall socket');
    expect(electrical.description.en.toLowerCase()).toContain('isolated circuit');
    const irrigation = requireScenario('irrigation');
    expect(irrigation.description.en).toContain('5,000 m²');
    expect(irrigation.description.en).toContain('olive');
    expect(irrigation.description.en).toContain('Mafraq');
    expect(irrigation.description.en).toContain('Jordan');
  });

  it('normalizes keys and finds category examples', () => {
    expect(getScenario(' CAR ')?.id).toBe('car');
    expect(getScenario('unknown-key')).toBeNull();
    expect(() => requireScenario('unknown-key')).toThrow();
    expect(getExamplesForCategory('plumbing').map((item) => item.id)).toEqual([
      'plumbing',
    ]);
    expect(getExamplesForCategory('  AUTOMOTIVE  ').map((item) => item.id)).toEqual([
      'car',
    ]);
    expect(getExamplesForCategory('')).toEqual([]);
    expect(getExamplesForCategory('unknown')).toEqual([]);
  });
});
