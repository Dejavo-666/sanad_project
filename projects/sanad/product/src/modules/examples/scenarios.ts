// Loads and validates content/examples/scenarios.json. Pure (no database, no
// server APIs), so the evaluation scripts and unit tests can use it too;
// intentionally omits 'server-only'.
import rawScenarios from '../../../content/examples/scenarios.json';
import {
  exampleScenarioFileSchema,
  type ExampleCardView,
  type ExampleKey,
  type ExampleScenario,
} from './types';

let cached: ExampleScenario[] | null = null;

export function parseExampleScenarios(raw: unknown): ExampleScenario[] {
  return exampleScenarioFileSchema.parse(raw).scenarios;
}

export function listExampleScenarios(): ExampleScenario[] {
  if (!cached) {
    cached = parseExampleScenarios(rawScenarios);
  }
  return cached;
}

export function getExampleScenario(key: ExampleKey): ExampleScenario {
  const scenario = listExampleScenarios().find((item) => item.key === key);
  if (!scenario) {
    throw new Error(`Unknown example scenario: ${key}`);
  }
  return scenario;
}

export function toExampleCard(
  scenario: ExampleScenario,
  locale: 'en' | 'ar',
): ExampleCardView {
  return {
    key: scenario.key,
    categorySlug: scenario.categorySlug,
    title: scenario.title[locale],
    description: scenario.description[locale],
  };
}

/** Example cards for a top-level category page, or all five for home. */
export function listExampleCards(
  locale: 'en' | 'ar',
  categorySlug?: string,
): ExampleCardView[] {
  return listExampleScenarios()
    .filter((scenario) => !categorySlug || scenario.categorySlug === categorySlug)
    .map((scenario) => toExampleCard(scenario, locale));
}
