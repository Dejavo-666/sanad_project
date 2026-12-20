import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  buildCriticQuizSystemPrompt,
  buildCriticQuizUserPrompt,
  buildCriticSystemPrompt,
  buildCriticUserPrompt,
  criticQuizResultSchema,
  criticResultSchema,
  normalizeCriticText,
  runAcademyCritic,
} from '@/modules/academy/critic';
import { estimateGenerateCostMicros } from '@/server/ai/pricing';
import type { Ai } from '@/server/ai/types';

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function makeRoot(prefix: string): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(root);
  return root;
}

function writeJson(file: string, value: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

type FixtureContent = {
  minutes: number;
  recap: string;
  objectiveBlocks: number[];
  intro: string;
  blocks: Array<{ type: 'text'; heading: string; body: string }>;
  keyPoints: string[];
  exercise: {
    title: string;
    steps: string[];
    doneWhen: string;
    safety: string[];
  };
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    answer: number;
    explanation: string;
  }>;
};

function makeContent(tag: string, withQuiz = true): {
  root: string;
  contentDir: string;
  dataDir: string;
  slug: string;
  title: string;
  content: FixtureContent;
} {
  const root = makeRoot(`sanad-critic-run-${tag}-`);
  const contentDir = path.join(root, 'content', 'academy');
  const slug = `critic-lesson-${tag}`;
  const title = 'Checking a household valve safely';
  const content: FixtureContent = {
    minutes: 10,
    recap: '',
    objectiveBlocks: [0],
    intro: 'Close the main valve before inspecting the pipework.',
    blocks: [
      {
        type: 'text',
        heading: 'Observation',
        body: 'Look at the label and record the visible markings.',
      },
    ],
    keyPoints: ['Write down what you observed.'],
    exercise: {
      title: 'Photograph the closed valve',
      steps: ['Take one clear photograph from a safe distance.'],
      doneWhen: 'The photograph and note are complete.',
      safety: ['Do not open any cover.'],
    },
    quiz: withQuiz
      ? [
          {
            id: 'q1',
            question: 'What should you do before inspecting the pipework?',
            options: ['Close the main valve', 'Open the cover', 'Ignore the label'],
            answer: 0,
            explanation: 'Closing the main valve isolates the water first.',
          },
        ]
      : [],
  };
  writeJson(path.join(contentDir, 'courses.json'), {
    version: 1,
    categories: [
      {
        slug: 'plumbing',
        levels: [
          {
            level: 1,
            modules: [
              {
                slug: 'critic-module',
                title: { en: 'Critic fixture module', ar: 'وحدة اختبار' },
                summary: { en: 'Fixture summary', ar: 'ملخص' },
                lessons: [
                  {
                    slug,
                    title: { en: title, ar: 'فحص محبس منزلي بأمان' },
                    objectives: [
                      { en: 'First objective', ar: 'الهدف الأول' },
                      { en: 'Second objective', ar: 'الهدف الثاني' },
                    ],
                    requires: [],
                    minutes: 10,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
  const lessonDir = path.join(contentDir, 'lessons', 'plumbing');
  writeJson(path.join(lessonDir, `${slug}.en.json`), content);
  return {
    root,
    contentDir,
    dataDir: path.join(root, 'data'),
    slug,
    title,
    content,
  };
}

type FakeCall = {
  ctx: { purpose: string; userId: string | null; budgetUsd?: number };
  text: string;
  system: string;
};

function fakeCriticAi(options: {
  calls: FakeCall[];
  findings: Array<Record<string, unknown>>;
  quizAnswers?: Array<Record<string, unknown>>;
  quote: string;
}): Pick<Ai, 'generate'> {
  const generate = async <T,>(
    ctx: FakeCall['ctx'],
    request: { system: string; parts: Array<{ kind: string; text?: string }> },
  ): Promise<T> => {
    const text = request.parts
      .map((part) => (part.kind === 'text' ? part.text ?? '' : ''))
      .join('\n');
    options.calls.push({ ctx, text, system: request.system });
    if (text.includes('TASK: ANSWER_QUIZ')) {
      return {
        answers: options.quizAnswers ?? [{ questionId: 'q1', selectedIndex: 0 }],
      } as T;
    }
    return {
      findings: [
        {
          category: 'unclear_step',
          severity: 'medium',
          quote: options.quote,
          explanation: 'Clarify this sentence.',
        },
        ...options.findings,
      ],
    } as T;
  };
  return { generate } as unknown as Pick<Ai, 'generate'>;
}

describe('senior academy critic run edge cases', () => {
  it('writes findings and a separate quiz answer report only under dataDir/academy-critic', async () => {
    const fixture = makeContent('write');
    const calls: FakeCall[] = [];
    const quote = 'Close the main valve before inspecting the pipework.';
    const result = await runAcademyCritic({
      ai: fakeCriticAi({
        calls,
        findings: [
          {
            category: 'factual_error',
            severity: 'high',
            quote: 'This quote does not exist anywhere in the lesson.',
            explanation: 'Must be dropped.',
          },
        ],
        quote,
        quizAnswers: [{ questionId: 'q1', selectedIndex: 2 }],
      }),
      contentDir: fixture.contentDir,
      dataDir: fixture.dataDir,
      field: 'plumbing',
      maxUsd: 1,
      model: 'gemini-4-hydrogen',
    });

    expect(result.calls).toBe(2);
    expect(result.errors).toEqual([]);
    expect(calls).toHaveLength(2);
    const findingsCall = calls[0]!;
    const quizCall = calls[1]!;
    expect(findingsCall.ctx.purpose).toBe('academy.critic');
    expect(findingsCall.ctx.userId).toBeNull();
    expect(findingsCall.ctx.budgetUsd).toBeGreaterThan(0);
    expect(findingsCall.text).toContain('TASK: REVIEW_LESSON');
    expect(findingsCall.system).toContain('wrong_level');
    expect(quizCall.text).toContain('TASK: ANSWER_QUIZ');
    expect(quizCall.text).not.toContain('explanation');
    expect(quizCall.text).toContain('What should you do before inspecting the pipework?');
    expect(quizCall.text).not.toContain('"answer"');
    expect(quizCall.text).not.toContain('Closing the main valve isolates');

    const output = path.join(fixture.dataDir, 'academy-critic', 'plumbing.md');
    expect(result.files).toEqual([{ field: 'plumbing', path: output }]);
    expect(fs.readdirSync(fixture.dataDir)).toEqual(['academy-critic']);
    expect(fs.readdirSync(path.join(fixture.dataDir, 'academy-critic'))).toEqual([
      'plumbing.md',
    ]);
    const markdown = fs.readFileSync(output, 'utf8');
    expect(markdown).toContain(quote);
    expect(markdown).toContain('unclear_step');
    expect(markdown).not.toContain('This quote does not exist anywhere in the lesson.');
    expect(markdown).toContain('q1: selected 2');
    expect(markdown).toContain('Dropped 1 finding');
  });

  it('stops before the quiz call that would take the run past maxUsd', async () => {
    const fixture = makeContent('cap');
    const fixtureContent = fixture.content;
    const findingsSystem = buildCriticSystemPrompt('en');
    const findingsParts = [
      {
        kind: 'text' as const,
        text: buildCriticUserPrompt({
          slug: fixture.slug,
          locale: 'en',
          level: 1,
          title: fixture.title,
          content: fixtureContent,
        }),
      },
    ];
    const quizQuestions = fixtureContent.quiz.map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options,
    }));
    const quizSystem = buildCriticQuizSystemPrompt('en');
    const quizParts = [
      {
        kind: 'text' as const,
        text: buildCriticQuizUserPrompt({
          slug: fixture.slug,
          locale: 'en',
          questions: quizQuestions,
        }),
      },
    ];
    const findingsEstimate = estimateGenerateCostMicros({
      model: 'gemini-4-hydrogen',
      system: findingsSystem,
      parts: findingsParts,
      maxOutputTokens: 2048,
    });
    const quizEstimate = estimateGenerateCostMicros({
      model: 'gemini-4-hydrogen',
      system: quizSystem,
      parts: quizParts,
      maxOutputTokens: 1024,
    });
    expect(quizEstimate).toBeGreaterThan(1);
    const capMicros = findingsEstimate + Math.floor(quizEstimate / 2);
    const maxUsd = Number((capMicros / 1_000_000).toFixed(6));

    const calls: FakeCall[] = [];
    const result = await runAcademyCritic({
      ai: fakeCriticAi({
        calls,
        findings: [],
        quote: fixtureContent.intro,
      }),
      contentDir: fixture.contentDir,
      dataDir: fixture.dataDir,
      field: 'plumbing',
      maxUsd,
      model: 'gemini-4-hydrogen',
    });

    expect(calls).toHaveLength(1);
    expect(calls[0]!.text).toContain('TASK: REVIEW_LESSON');
    expect(result.calls).toBe(1);
    expect(result.stoppedAtCap).toBe(true);
    const markdown = fs.readFileSync(
      path.join(fixture.dataDir, 'academy-critic', 'plumbing.md'),
      'utf8',
    );
    expect(markdown).toContain(fixtureContent.intro);
    expect(markdown).toContain('Stopped at cap: yes');
  });

  it('uses the max-usd budget override instead of the daily budget for critic contexts', async () => {
    const fixture = makeContent('budget', false);
    const db: Db = await createTestDb();
    await db.insert(schema.aiCalls).values({
      id: crypto.randomUUID(),
      userId: null,
      purpose: 'other.task',
      model: 'gemini-4-hydrogen',
      costMicros: 2_000_000,
    });
    const calls: FakeCall[] = [];
    await runAcademyCritic({
      ai: fakeCriticAi({
        calls,
        findings: [],
        quote: fixture.content.intro,
      }),
      contentDir: fixture.contentDir,
      dataDir: fixture.dataDir,
      field: 'plumbing',
      maxUsd: 0.5,
      model: 'gemini-4-hydrogen',
      db,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.ctx.purpose).toBe('academy.critic');
    expect(calls[0]!.ctx.userId).toBeNull();
    // $2 already spent today + $0.50 critic allowance.
    expect(calls[0]!.ctx.budgetUsd).toBeCloseTo(2.5, 5);
  });

  it('rejects a non-positive max-usd and an unknown field', async () => {
    await expect(
      runAcademyCritic({
        ai: fakeCriticAi({
          calls: [],
          findings: [],
          quote: 'x',
        }),
        contentDir: path.join(process.cwd(), 'content', 'academy'),
        dataDir: path.join(process.cwd(), '.data'),
        maxUsd: 0,
      }),
    ).rejects.toThrow(/max-usd/i);
    await expect(
      runAcademyCritic({
        ai: fakeCriticAi({
          calls: [],
          findings: [],
          quote: 'x',
        }),
        contentDir: path.join(process.cwd(), 'content', 'academy'),
        dataDir: path.join(process.cwd(), '.data'),
        field: 'no-such-field',
        maxUsd: 1,
      }),
    ).rejects.toThrow(/unknown academy field/i);
  });

  it('scripted critic fixture carries both findings and quiz answers under one purpose', () => {
    const fixture = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'tests', 'fixtures', 'ai', 'academy.critic.json'),
        'utf8',
      ),
    ) as unknown;
    expect(criticResultSchema.safeParse(fixture).success).toBe(true);
    expect(criticQuizResultSchema.safeParse(fixture).success).toBe(true);
    expect(normalizeCriticText('٢٥ نيوتن\u200f متر')).toBe('25 نيوتن متر');
  });
});
