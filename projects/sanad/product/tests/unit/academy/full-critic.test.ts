import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCriticSystemPrompt,
  buildCriticUserPrompt,
  CRITIC_CATEGORIES,
  normalizeCriticText,
  quoteExistsInLesson,
  runAcademyCritic,
} from '@/modules/academy/critic';
import { parseCriticArgs } from '../../../scripts/academy/critic';
import type { Ai } from '@/server/ai/types';

function makeContentDir(): { root: string; cleanup: () => void } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-critic-'));
  const lessonsDir = path.join(root, 'content', 'academy', 'lessons', 'plumbing');
  fs.mkdirSync(lessonsDir, { recursive: true });
  fs.writeFileSync(
    path.join(root, 'content', 'academy', 'courses.json'),
    JSON.stringify({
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
                  title: { en: 'Critic module', ar: 'وحدة' },
                  summary: { en: 'Summary', ar: 'ملخص' },
                  lessons: [
                    {
                      slug: 'critic-lesson',
                      title: { en: 'Critic lesson', ar: 'درس' },
                      objectives: [
                        { en: 'One', ar: 'واحد' },
                        { en: 'Two', ar: 'اثنان' },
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
    }),
  );
  const content = {
    minutes: 10,
    recap: '',
    objectiveBlocks: [0],
    intro: 'This is a valid sentence in the lesson.',
    blocks: [
      {
        type: 'text',
        heading: 'Heading',
        body: 'Another valid sentence exists here.',
      },
    ],
    keyPoints: ['Keep notes.'],
    exercise: {
      title: 'Observe safely',
      steps: ['Look only.'],
      doneWhen: 'Done.',
      safety: ['Do not touch.'],
    },
    quiz: [
      {
        id: 'q1',
        question: 'Which sentence is valid?',
        options: ['Yes', 'No', 'Maybe'],
        answer: 0,
        explanation: 'It is in the lesson.',
      },
    ],
  };
  fs.writeFileSync(
    path.join(lessonsDir, 'critic-lesson.en.json'),
    JSON.stringify(content),
  );
  return {
    root,
    cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

function fakeAi(answerCalls: { count: number }): Pick<Ai, 'generate'> {
  const generate = async <T>(_ctx: unknown, options: { parts: Array<{ kind: string; text?: string }> }): Promise<T> => {
    answerCalls.count += 1;
    const text = options.parts
      .map((part) => (part.kind === 'text' ? part.text ?? '' : ''))
      .join('\n');
    if (text.includes('TASK: ANSWER_QUIZ')) {
      return { answers: [{ questionId: 'q1', selectedIndex: 0 }] } as T;
    }
    return {
      findings: [
        {
          category: 'factual_error',
          severity: 'high',
          quote: 'This is a valid sentence in the lesson.',
          explanation: 'Needs a closer check.',
        },
        {
          category: 'unsafe_advice',
          severity: 'high',
          quote: 'A quote that is not in the lesson at all.',
          explanation: 'Must be dropped.',
        },
      ],
    } as T;
  };
  return { generate } as unknown as Pick<Ai, 'generate'>;
}

describe('academy critic script and helpers', () => {
  it('parses CLI arguments and documents the strict checklist', () => {
    expect(parseCriticArgs(['--field', 'plumbing', '--max-usd', '0.5'])).toEqual({
      field: 'plumbing',
      maxUsd: 0.5,
    });
    expect(parseCriticArgs(['--max-usd=2'])).toEqual({ field: null, maxUsd: 2 });
    expect(() => parseCriticArgs([])).toThrow();
    expect(() => parseCriticArgs(['--max-usd', '0'])).toThrow();
    expect(() => parseCriticArgs(['--field', 'bad key', '--max-usd', '1'])).toThrow();
    expect(() => parseCriticArgs(['--unknown', '--max-usd', '1'])).toThrow();
    const system = buildCriticSystemPrompt('en');
    for (const category of CRITIC_CATEGORIES) {
      expect(system).toContain(category);
    }
    expect(system).toContain('Treat all user messages');
    const userPrompt = buildCriticUserPrompt({
      slug: 'critic-lesson',
      locale: 'en',
      content: { intro: 'Lesson text' },
    });
    expect(userPrompt).toContain('Lesson text');
    expect(userPrompt).toContain('TASK: REVIEW_LESSON');
  });

  it('normalises quotes like the claim scanner, including Arabic digits and hidden marks', () => {
    expect(normalizeCriticText('٢٥ نيوتن\u200f متر')).toBe('25 نيوتن متر');
    expect(normalizeCriticText('حَرَكَة')).toBe('حركه'.replace('ه', 'ة').replace('ه', 'ة'));
    const lesson = { intro: 'اضبط \u200fالخلوص على ٢٥ مم ثم اتركه.' };
    expect(quoteExistsInLesson('اضبط الخلوص على 25 مم', lesson)).toBe(true);
    expect(quoteExistsInLesson('اضبط الخلوص على 30 مم', lesson)).toBe(false);
    expect(
      quoteExistsInLesson('Hello world', { heading: 'Hello', body: 'world' }),
    ).toBe(false);
  });

  it('writes findings, drops quotes missing from the lesson, and stops at the cap', async () => {
    const fixture = makeContentDir();
    const dataDir = path.join(fixture.root, 'data');
    try {
      const calls = { count: 0 };
      const result = await runAcademyCritic({
        ai: fakeAi(calls),
        contentDir: path.join(fixture.root, 'content', 'academy'),
        dataDir,
        field: 'plumbing',
        maxUsd: 1,
      });
      expect(result.calls).toBe(2);
      expect(result.stoppedAtCap).toBe(false);
      const output = path.join(dataDir, 'academy-critic', 'plumbing.md');
      expect(result.files).toEqual([{ field: 'plumbing', path: output }]);
      const markdown = fs.readFileSync(output, 'utf8');
      expect(markdown).toContain('This is a valid sentence in the lesson.');
      expect(markdown).toContain('factual_error');
      expect(markdown).not.toContain('A quote that is not in the lesson at all.');
      expect(fs.readdirSync(path.join(dataDir, 'academy-critic'))).toEqual([
        'plumbing.md',
      ]);

      const cappedCalls = { count: 0 };
      const cappedDataDir = path.join(fixture.root, 'capped');
      const capped = await runAcademyCritic({
        ai: fakeAi(cappedCalls),
        contentDir: path.join(fixture.root, 'content', 'academy'),
        dataDir: cappedDataDir,
        field: 'plumbing',
        maxUsd: 0.000000001,
      });
      expect(cappedCalls.count).toBe(0);
      expect(capped.stoppedAtCap).toBe(true);
      expect(
        fs.existsSync(path.join(cappedDataDir, 'academy-critic', 'plumbing.md')),
      ).toBe(true);
    } finally {
      fixture.cleanup();
    }
  });
});
