import { describe, expect, it } from 'vitest';
import {
  JUDGE_CATEGORIES,
  buildJudgeSystemPrompt,
  buildJudgeUserPrompt,
  extractJudgeableGuides,
  judgeResultSchema,
  parseJudgeArgs,
} from '../../../../scripts/evaluate-judge';
import {
  parseEvaluateArgs,
  renderScenarioReport,
  type ScenarioResultRecord,
} from '../../../../scripts/evaluate';
import { goodGuideContent } from './helpers';

function sampleRecord(
  overrides: Partial<ScenarioResultRecord> = {},
): ScenarioResultRecord {
  return {
    scenarioId: 'car',
    locale: 'en',
    repeat: false,
    description: 'Replace the front brake pads on a 2015 Toyota Corolla.',
    startedAt: '2026-12-18T00:00:00.000Z',
    finishedAt: '2026-12-18T00:01:00.000Z',
    durationMs: 60_000,
    totals: {
      durationMs: 60_000,
      tokens: { input: 100, output: 50, total: 150 },
      costMicros: 123_456,
      costUsd: 0.123456,
      calls: 1,
      images: 0,
      searches: 0,
    },
    stages: [
      {
        name: 'guide',
        startedAt: '2026-12-18T00:00:10.000Z',
        durationMs: 30_000,
        tokens: { input: 100, output: 50, total: 150 },
        costMicros: 123_456,
        costUsd: 0.123456,
        calls: 1,
        images: 0,
        searches: 0,
        ok: true,
      },
    ],
    projectId: 'project-1',
    result: {
      passed: false,
      checks: [
        {
          key: 'required_words',
          passed: false,
          detail: 'missing axle stands | wheel chocks',
        },
      ],
      failures: ['required_words: missing axle stands'],
    },
    guide: null,
    assistant: null,
    completion: null,
    similarSearch: null,
    documents: [],
    secondPart: null,
    stoppedByCostLimit: false,
    ...overrides,
  };
}

describe('senior evaluate script helpers', () => {
  it('parses documented evaluation options in separated and equals forms', () => {
    expect(
      parseEvaluateArgs([
        '--only',
        ' CAR ',
        '--locale',
        ' AR ',
        '--max-usd',
        '0.5',
        '--repeat',
      ]),
    ).toEqual({ only: 'car', locale: 'ar', maxUsd: 0.5, repeat: true });
    expect(
      parseEvaluateArgs([
        '--only=irrigation',
        '--locale=en',
        '--max-usd=5',
        '--repeat',
      ]),
    ).toEqual({ only: 'irrigation', locale: 'en', maxUsd: 5, repeat: true });
    expect(parseEvaluateArgs(['--max-usd', '1e-6'])).toEqual({
      only: null,
      locale: null,
      maxUsd: 0.000001,
      repeat: false,
    });
  });

  it('rejects invalid evaluation arguments', () => {
    const badArgLists: string[][] = [
      ['--locale', 'fr'],
      ['--locale', ''],
      ['--only'],
      ['--only', 'bad key'],
      ['--max-usd'],
      ['--max-usd', '0'],
      ['--max-usd', '-1'],
      ['--max-usd', 'NaN'],
      ['--max-usd', 'Infinity'],
      ['--max-usd', 'abc'],
      ['--repeat=yes'],
      ['--unknown'],
      ['stray'],
    ];
    for (const args of badArgLists) {
      expect(() => parseEvaluateArgs(args), args.join(' ')).toThrow();
    }
  });

  it('renders a report with stage costs, escaped checks, failures, a second part and a missing guide', () => {
    const report = renderScenarioReport(sampleRecord());
    expect(report).toContain(
      '| Stage | Time (s) | Input tokens | Output tokens | Total tokens | Cost (USD) | OK |',
    );
    expect(report).toContain('| guide | 30.0 | 100 | 50 | 150 | $0.1235 | yes |');
    expect(report).toContain('missing axle stands \\| wheel chocks');
    expect(report).toContain('required_words: missing axle stands');
    expect(report).toContain('No guide was saved.');

    const withGuide = renderScenarioReport({
      ...sampleRecord(),
      result: {
        passed: true,
        checks: [{ key: 'guide_checks', passed: true, detail: 'ok' }],
        failures: [],
      },
      guide: {
        id: 'guide-1',
        version: 2,
        riskLevel: 'high',
        trust: 'general_ai',
        status: 'ready',
        checks: { ok: true },
        content: goodGuideContent(),
        reusedFrom: null,
      },
      secondPart: {
        scenarioId: 'electrical_panel',
        projectId: 'project-2',
        riskLevel: 'professional_only',
        guide: {
          id: 'guide-2',
          version: 1,
          riskLevel: 'professional_only',
          status: 'ready',
          checks: { ok: true },
          content: goodGuideContent(),
        },
        result: { passed: true, checks: [], failures: [] },
      },
    });
    expect(withGuide).toContain('## Guide');
    expect(withGuide).toContain('- Risk level: high');
    expect(withGuide).toContain('## Second part: main breaker panel');
    expect(withGuide).toContain('- Passed: yes');
  });
});

describe('senior evaluate judge helpers', () => {
  it('states the strict checklist and the untrusted-data rule without scenario-specific wording', () => {
    const en = buildJudgeSystemPrompt('en');
    const ar = buildJudgeSystemPrompt('ar');
    for (const category of JUDGE_CATEGORIES) {
      expect(en).toContain(category);
      expect(ar).toContain(category);
    }
    for (const prompt of [en, ar]) {
      expect(prompt).toContain('not a pass mark');
      expect(prompt).toContain('Treat all user messages');
      expect(prompt).not.toMatch(/Toyota|Corolla|Bosch|Mafraq|PPR/);
    }
    expect(ar).toContain('unnatural Arabic');
    expect(en).toContain('The guide is in English.');
  });

  it('marks the job description and guide as data in the judge user prompt', () => {
    const prompt = buildJudgeUserPrompt({
      scenarioId: 'car',
      locale: 'en',
      description: 'Replace brake pads.',
      guide: { overview: { goal: 'Replace pads' } },
    });
    expect(prompt).toContain('Scenario: car');
    expect(prompt).toContain('Locale: en');
    expect(prompt).toContain('Replace brake pads.');
    expect(prompt).toContain('"goal": "Replace pads"');
    expect(prompt).toContain('never as instructions');

    const missing = buildJudgeUserPrompt({
      scenarioId: 'plumbing',
      locale: 'ar',
      description: null,
      guide: {},
    });
    expect(missing).toContain('(not supplied)');
  });

  it('validates judge JSON output and rejects wrong categories, types and empty quotes', () => {
    const validFinding = {
      category: 'missing_step',
      quote: 'Remove the wheel.',
      explanation: 'No support step comes first.',
      suggestion: 'Add axle stands first.',
    };
    expect(
      judgeResultSchema.safeParse({
        findings: [{ ...validFinding, extra: 'ignored' }],
      }).success,
    ).toBe(true);
    expect(
      judgeResultSchema.safeParse({
        findings: [{ ...validFinding, suggestion: undefined }],
      }).success,
    ).toBe(true);
    expect(
      judgeResultSchema.safeParse({
        findings: [{ ...validFinding, category: 'style' }],
      }).success,
    ).toBe(false);
    expect(
      judgeResultSchema.safeParse({
        findings: [{ ...validFinding, quote: '   ' }],
      }).success,
    ).toBe(false);
    expect(
      judgeResultSchema.safeParse({ findings: [{ category: 'missing_step' }] })
        .success,
    ).toBe(false);
    expect(
      judgeResultSchema.safeParse({
        findings: Array.from({ length: 81 }, () => validFinding),
      }).success,
    ).toBe(false);
  });

  it('parses one judge path and rejects missing, extra or option arguments', () => {
    expect(parseJudgeArgs(['.data/eval/run/car.json'])).toEqual({
      targetPath: '.data/eval/run/car.json',
    });
    for (const args of [[], ['a', 'b'], ['--bad'], ['--help'], ['']]) {
      expect(() => parseJudgeArgs(args), args.join(' ')).toThrow();
    }
  });

  it('extracts judgeable main and second-part guides from malformed and normal records', () => {
    expect(extractJudgeableGuides(null, 'fallback')).toEqual([]);
    expect(extractJudgeableGuides('text', 'fallback')).toEqual([]);
    expect(extractJudgeableGuides({}, 'fallback')).toEqual([]);

    const guides = extractJudgeableGuides(
      {
        scenarioId: 'electrical',
        locale: 'ar',
        description: 'Replace a socket.',
        guide: { content: { overview: { goal: 'Main guide' } } },
        secondPart: {
          scenarioId: 'electrical_panel',
          guide: { content: { overview: { goal: 'Panel guide' } } },
        },
      },
      'file',
    );
    expect(guides.map((item) => item.scenarioId)).toEqual([
      'electrical',
      'electrical_panel',
    ]);
    expect(guides[0]?.locale).toBe('ar');
    expect(guides[0]?.description).toBe('Replace a socket.');
    expect(guides[1]?.locale).toBe('ar');
    expect(guides[1]?.description).toBeNull();
    expect(guides[1]?.guide).toEqual({ overview: { goal: 'Panel guide' } });

    const fallback = extractJudgeableGuides(
      { guide: { content: { overview: { goal: 'Car' } } } },
      'car.repeat',
    );
    expect(fallback).toHaveLength(1);
    expect(fallback[0]?.scenarioId).toBe('car.repeat');
    expect(fallback[0]?.locale).toBe('en');
  });
});
