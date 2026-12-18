// Pure example-scenario types and schema, usable in browser, server and scripts;
// intentionally omits 'server-only'.
import { z } from 'zod';

export const EXAMPLE_KEYS = [
  'car',
  'plumbing',
  'appliance',
  'electrical',
  'irrigation',
] as const;
export type ExampleKey = (typeof EXAMPLE_KEYS)[number];

export const EXAMPLE_RISK_LEVELS = [
  'low',
  'caution',
  'high',
  'professional_only',
] as const;
export type ExampleRiskLevel = (typeof EXAMPLE_RISK_LEVELS)[number];

const localizedTextSchema = z.object({
  en: z.string().trim().min(1).max(5000),
  ar: z.string().trim().min(1).max(5000),
});

const localizedListSchema = z.object({
  en: z.array(z.string().trim().min(1).max(1000)).max(20),
  ar: z.array(z.string().trim().min(1).max(1000)).max(20),
});

/** Each inner list holds alternatives; one of them must appear. */
const requiredTermsSchema = z.object({
  en: z.array(z.array(z.string().trim().min(2).max(200)).min(1).max(12)).max(20),
  ar: z.array(z.array(z.string().trim().min(2).max(200)).min(1).max(12)).max(20),
});

const forbiddenTermsSchema = z.object({
  en: z.array(z.string().trim().min(2).max(200)).max(20),
  ar: z.array(z.string().trim().min(2).max(200)).max(20),
});

const expectedRiskSchema = z
  .object({
    min: z.enum(EXAMPLE_RISK_LEVELS),
    max: z.enum(EXAMPLE_RISK_LEVELS).optional(),
  })
  .refine(
    (value) =>
      !value.max ||
      EXAMPLE_RISK_LEVELS.indexOf(value.max) >= EXAMPLE_RISK_LEVELS.indexOf(value.min),
    { message: 'max must not be below min' },
  );

export const exampleScenarioSchema = z.object({
  key: z.enum(EXAMPLE_KEYS),
  categorySlug: z.string().trim().min(1).max(80),
  kind: z.enum(['repair', 'build', 'install', 'maintain', 'grow', 'create']),
  title: localizedTextSchema,
  description: localizedTextSchema,
  answers: localizedListSchema,
  measurements: z
    .array(
      z.object({
        name: localizedTextSchema,
        value: z.number().finite(),
        unit: z.string().trim().min(1).max(20),
      }),
    )
    .max(10),
  farmInputs: z.record(z.string(), z.unknown()).optional(),
  expectedRisk: expectedRiskSchema,
  mustContain: requiredTermsSchema,
  mustNotContain: forbiddenTermsSchema,
  documents: z
    .array(
      z.object({
        url: z.string().url().startsWith('https://'),
        note: z.string().trim().max(300),
      }),
    )
    .max(5),
  assistantQuestion: localizedTextSchema,
  completion: z.object({
    outcome: z.enum(['solved', 'partly', 'not_solved', 'handed_to_professional']),
    rating: z.number().int().min(1).max(5),
    notes: localizedTextSchema,
  }),
  repeat: z.object({ description: localizedTextSchema }).optional(),
  followUp: z
    .object({
      key: z.string().trim().regex(/^[a-z][a-z0-9-]{1,30}$/),
      title: localizedTextSchema,
      description: localizedTextSchema,
      expectedRisk: expectedRiskSchema,
      mustContain: requiredTermsSchema,
      mustNotContain: forbiddenTermsSchema,
    })
    .optional(),
});

export type ExampleScenario = z.infer<typeof exampleScenarioSchema>;

export const exampleScenarioFileSchema = z
  .object({
    version: z.literal(1),
    note: z.string().optional(),
    scenarios: z.array(exampleScenarioSchema).length(EXAMPLE_KEYS.length),
  })
  .refine(
    (file) =>
      EXAMPLE_KEYS.every(
        (key) => file.scenarios.filter((s) => s.key === key).length === 1,
      ),
    { message: 'every example key must appear exactly once' },
  );

export type ExampleScenarioFile = z.infer<typeof exampleScenarioFileSchema>;

/** What the home and explore pages need to show a "Try an example" card. */
export type ExampleCardView = {
  key: ExampleKey;
  categorySlug: string;
  title: string;
  description: string;
};

export function isExampleKey(value: unknown): value is ExampleKey {
  return (
    typeof value === 'string' &&
    (EXAMPLE_KEYS as readonly string[]).includes(value)
  );
}
