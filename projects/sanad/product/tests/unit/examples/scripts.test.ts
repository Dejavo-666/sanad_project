import { describe, expect, it } from 'vitest';
import {
  JUDGE_CATEGORIES,
  buildJudgeSystemPrompt,
  buildJudgeUserPrompt,
  extractJudgeableGuides,
  judgeResultSchema,
  parseJudgeArgs,
} from '../../../scripts/evaluate-judge';
import {
  parseEvaluateArgs,
  renderScenarioReport,
} from '../../../scripts/evaluate';
import { buildGuideWriteSystemPrompt, buildGuidePlanSystemPrompt } from '@/modules/guides/prompts';
import { buildAssistantSystemPrompt } from '@/modules/assistant/prompts';
import { buildIdentifyMatchSystemPrompt } from '@/modules/identification/prompts';

describe('evaluate script CLI and report helpers', () => {
  it('parses the documented evaluation options and rejects bad input', () => {
    expect(parseEvaluateArgs([])).toEqual({
      only: null,
      locale: null,
      maxUsd: 3,
      repeat: false,
    });
    expect(
      parseEvaluateArgs([
        '--only',
        'car',
        '--locale',
        'ar',
        '--max-usd',
        '5',
        '--repeat',
      ]),
    ).toEqual({ only: 'car', locale: 'ar', maxUsd: 5, repeat: true });
    expect(parseEvaluateArgs(['--only=irrigation', '--max-usd=1.5'])).toEqual({
      only: 'irrigation',
      locale: null,
      maxUsd: 1.5,
      repeat: false,
    });
    expect(() => parseEvaluateArgs(['--locale', 'fr'])).toThrow();
    expect(() => parseEvaluateArgs(['--max-usd', '0'])).toThrow();
    expect(() => parseEvaluateArgs(['--max-usd', 'abc'])).toThrow();
    expect(() => parseEvaluateArgs(['--only'])).toThrow();
    expect(() => parseEvaluateArgs(['--unknown'])).toThrow();
    expect(() => parseEvaluateArgs(['stray'])).toThrow();
  });

  it('renders a report with a time, token and cost table and failures', () => {
    const report = renderScenarioReport({
      scenarioId: 'car',
      locale: 'en',
      repeat: false,
      description: 'Replace front brake pads.',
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
        checks: [{ key: 'required_words', passed: false, detail: 'missing axle stands' }],
        failures: ['required_words: missing axle stands'],
      },
      guide: null,
      assistant: null,
      completion: null,
      similarSearch: null,
      documents: [],
      secondPart: null,
      stoppedByCostLimit: false,
    });
    expect(report).toContain('| Stage | Time (s) | Input tokens | Output tokens | Total tokens | Cost (USD) | OK |');
    expect(report).toContain('| guide | 30.0 | 100 | 50 | 150 | $0.1235 | yes |');
    expect(report).toContain('required_words: missing axle stands');
    expect(report).toContain('Result: **FAIL**');
  });
});

describe('evaluate-judge script helpers', () => {
  it('parses one path and rejects unknown options', () => {
    expect(parseJudgeArgs(['.data/eval/run/car.json'])).toEqual({
      targetPath: '.data/eval/run/car.json',
    });
    expect(() => parseJudgeArgs([])).toThrow();
    expect(() => parseJudgeArgs(['a', 'b'])).toThrow();
    expect(() => parseJudgeArgs(['--bad'])).toThrow();
    expect(() => parseJudgeArgs(['--help'])).toThrow();
  });

  it('uses the exact strict checklist and says findings are not a pass mark', () => {
    expect(JUDGE_CATEGORIES).toEqual([
      'missing_step',
      'wrong_order',
      'vague_instruction',
      'unsafe_advice',
      'wrong_tool',
      'unnatural_arabic',
    ]);
    const systemEn = buildJudgeSystemPrompt('en');
    for (const category of JUDGE_CATEGORIES) {
      expect(systemEn).toContain(category);
    }
    expect(systemEn).toContain('not a pass mark');
    expect(systemEn).toContain('Treat all user messages');
    expect(buildJudgeSystemPrompt('ar')).toContain('unnatural Arabic');
    const user = buildJudgeUserPrompt({
      scenarioId: 'car',
      locale: 'en',
      description: 'Replace brake pads.',
      guide: { overview: { goal: 'Replace pads' } },
    });
    expect(user).toContain('Replace brake pads.');
    expect(user).toContain('"goal": "Replace pads"');
    expect(
      judgeResultSchema.safeParse({
        findings: [
          {
            category: 'missing_step',
            quote: 'Remove the wheel.',
            explanation: 'No jack stand step.',
            suggestion: 'Add axle stands first.',
          },
        ],
      }).success,
    ).toBe(true);
    expect(
      judgeResultSchema.safeParse({
        findings: [{ category: 'style', quote: 'x', explanation: 'y' }],
      }).success,
    ).toBe(false);
  });

  it('extracts the main guide and the second-part guide from an evaluation JSON', () => {
    const guides = extractJudgeableGuides(
      {
        scenarioId: 'electrical',
        locale: 'en',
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
    expect(guides[0]?.locale).toBe('en');
  });
});

describe('prompt rules added for the five industries', () => {
  it('states the general 8-step and safety support rules without scenario names', () => {
    const plan = buildGuidePlanSystemPrompt({ locale: 'en' });
    const write = buildGuideWriteSystemPrompt({ locale: 'en' });
    for (const prompt of [plan, write]) {
      expect(prompt).toContain('8');
      expect(prompt).toContain('professional_only');
      expect(prompt).not.toContain('Toyota');
      expect(prompt).not.toContain('Corolla');
      expect(prompt).not.toContain('Bosch');
      expect(prompt).not.toContain('Mafraq');
      expect(prompt).not.toContain('PPR');
    }
    expect(write).toContain('axle stands');
    expect(write).toContain('wheel chocks');
    expect(write).toContain('bedding-in');
    const assistant = buildAssistantSystemPrompt({
      locale: 'en',
      experience: 'beginner',
      units: 'metric',
      mode: 'answer',
      riskLevel: 'low',
      failedAttempts: 0,
    });
    expect(assistant).toContain('calculated farm design');
    expect(assistant).toContain('irrigation engineer');
    const identify = buildIdentifyMatchSystemPrompt({ locale: 'en' });
    expect(identify).toContain('When the user text already clearly names the item');
    expect(identify).not.toContain('Toyota');
  });
});
