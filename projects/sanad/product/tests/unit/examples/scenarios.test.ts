import { describe, expect, it } from 'vitest';
import rawScenarios from '../../../content/examples/scenarios.json';
import {
  getExampleScenario,
  listExampleCards,
  listExampleScenarios,
  parseExampleScenarios,
} from '@/modules/examples/scenarios';
import { arabicLetterShare, isRightLanguage } from '@/modules/examples/evaluate';
import { EXAMPLE_KEYS, isExampleKey } from '@/modules/examples/types';

describe('example scenarios', () => {
  it('has the five examples, each once, in valid form', () => {
    const scenarios = listExampleScenarios();
    expect(scenarios.map((scenario) => scenario.key).sort()).toEqual([...EXAMPLE_KEYS].sort());
    expect(getExampleScenario('car').categorySlug).toBe('automotive');
    expect(getExampleScenario('plumbing').categorySlug).toBe('plumbing');
    expect(getExampleScenario('appliance').categorySlug).toBe('appliances');
    expect(getExampleScenario('electrical').categorySlug).toBe('electrical');
    expect(getExampleScenario('irrigation').categorySlug).toBe('agriculture');
    expect(getExampleScenario('irrigation').kind).toBe('build');
    expect(getExampleScenario('irrigation').farmInputs).toBeDefined();
  });

  it('writes every visible text in the right language for English and Arabic', () => {
    for (const scenario of listExampleScenarios()) {
      const texts = [
        scenario.title,
        scenario.description,
        scenario.assistantQuestion,
        scenario.completion.notes,
        ...(scenario.repeat ? [scenario.repeat.description] : []),
        ...(scenario.followUp ? [scenario.followUp.title, scenario.followUp.description] : []),
      ];
      for (const text of texts) {
        expect(isRightLanguage(text.en, 'en'), `${scenario.key} en: ${text.en}`).toBe(true);
        expect(isRightLanguage(text.ar, 'ar'), `${scenario.key} ar: ${text.ar}`).toBe(true);
      }
      expect(scenario.answers.en.length).toBe(scenario.answers.ar.length);
      for (const answer of scenario.answers.ar) {
        expect(arabicLetterShare(answer)).toBeGreaterThan(0.6);
      }
      // Both languages check the same number of required word groups.
      expect(scenario.mustContain.en.length).toBe(scenario.mustContain.ar.length);
    }
  });

  it('keeps the expected risk ranges of the task brief', () => {
    expect(getExampleScenario('car').expectedRisk.min).toBe('high');
    expect(getExampleScenario('electrical').expectedRisk.min).toBe('high');
    expect(getExampleScenario('electrical').followUp?.expectedRisk.min).toBe('professional_only');
    expect(getExampleScenario('appliance').expectedRisk.min).toBe('caution');
    expect(getExampleScenario('plumbing').expectedRisk).toEqual({ min: 'low', max: 'caution' });
    expect(getExampleScenario('plumbing').repeat).toBeDefined();
    expect(getExampleScenario('appliance').repeat).toBeDefined();
  });

  it('refuses a file with a missing or doubled example', () => {
    const copy = JSON.parse(JSON.stringify(rawScenarios)) as { scenarios: Array<{ key: string }> };
    copy.scenarios[1]!.key = copy.scenarios[0]!.key;
    expect(() => parseExampleScenarios(copy)).toThrow();
    const short = JSON.parse(JSON.stringify(rawScenarios)) as { scenarios: unknown[] };
    short.scenarios.pop();
    expect(() => parseExampleScenarios(short)).toThrow();
  });

  it('lists cards for home (all five) and for one field, in the page language', () => {
    expect(listExampleCards('en')).toHaveLength(5);
    const plumbingAr = listExampleCards('ar', 'plumbing');
    expect(plumbingAr).toHaveLength(1);
    expect(plumbingAr[0]!.title).toBe(getExampleScenario('plumbing').title.ar);
    expect(listExampleCards('en', 'woodwork')).toEqual([]);
    expect(isExampleKey('car')).toBe(true);
    expect(isExampleKey('boat')).toBe(false);
    expect(isExampleKey(undefined)).toBe(false);
  });
});
