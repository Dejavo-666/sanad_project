import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkAcademyContent } from '@/modules/academy/content-checks';
import type { AcademyContentIssue } from '@/modules/academy/content-check-types';
import {
  checkQuizBalance,
  optionLength,
  quizBalance,
  quizFingerprint,
} from '@/modules/academy/content-check-quiz';
import { QUIZ_BALANCE_BASELINE } from '@/modules/academy/quiz-balance-baseline';
import { lessonContentSchema, type LessonContent, type QuizQuestion } from '@/modules/academy/types';

const contentRoot = path.join(process.cwd(), 'content', 'academy');
const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
const FILE = 'lessons/plumbing/example.en.json';

/** Build a question; `lengths` are option lengths, `answer` the right index. */
function question(id: string, answer: number, lengths: number[]): QuizQuestion {
  return {
    id,
    question: `Question ${id}?`,
    options: lengths.map((length, index) => `${String.fromCharCode(97 + index)}${'x'.repeat(length - 1)}`),
    answer,
    explanation: 'Because.',
  };
}

function run(quiz: QuizQuestion[], baseline: Record<string, string> = {}): AcademyContentIssue[] {
  const issues: AcademyContentIssue[] = [];
  checkQuizBalance(quiz, FILE, issues, { slug: 'example' }, baseline);
  return issues;
}

const even = [20, 20, 20, 20];

describe('quiz balance: measuring', () => {
  it('counts distinct answer positions', () => {
    expect(quizBalance([question('q1', 2, even), question('q2', 0, even), question('q3', 2, even)]).positions).toEqual([0, 2]);
  });

  it('counts the right answer as longest only when it beats every wrong option', () => {
    const balance = quizBalance([
      question('q1', 0, [30, 20, 20, 20]),
      question('q2', 1, [20, 30, 30, 20]), // tied with a wrong option: no hint
      question('q3', 2, [10, 10, 11]),
    ]);
    expect(balance.longest).toEqual(['q1', 'q3']);
  });

  it('counts the right answer as shortest only when every wrong option is longer', () => {
    const balance = quizBalance([
      question('q1', 0, [10, 20, 20, 20]),
      question('q2', 1, [20, 10, 10, 20]),
    ]);
    expect(balance.shortest).toEqual(['q1']);
  });

  it('measures characters, not bytes, and ignores outer spaces', () => {
    expect(optionLength('  قاطع الدائرة  ')).toBe('قاطع الدائرة'.length);
    expect(optionLength('قاطع')).toBe(4);
  });

  it('fingerprints options and answers only', () => {
    const quiz = [question('q1', 1, [10, 12, 14])];
    const reworded = [{ ...quiz[0]!, question: 'Another wording?', explanation: 'Other.' }];
    const moved = [{ ...quiz[0]!, answer: 2 }];
    const edited = [{ ...quiz[0]!, options: ['one', 'two', 'three'] }];
    expect(quizFingerprint(reworded)).toBe(quizFingerprint(quiz));
    expect(quizFingerprint(moved)).not.toBe(quizFingerprint(quiz));
    expect(quizFingerprint(edited)).not.toBe(quizFingerprint(quiz));
  });
});

describe('quiz balance: rules', () => {
  const balanced = [
    question('q1', 0, even),
    question('q2', 1, even),
    question('q3', 2, even),
    question('q4', 3, even),
    question('q5', 1, even),
  ];

  it('passes an even quiz that uses at least three positions', () => {
    expect(run(balanced)).toEqual([]);
    expect(run(balanced.slice(0, 3))).toEqual([]);
  });

  it('skips a lesson with no quiz', () => {
    expect(run([])).toEqual([]);
  });

  it('fails a quiz whose right answers use only two positions', () => {
    const issues = run([
      question('q1', 0, even),
      question('q2', 1, even),
      question('q3', 0, even),
      question('q4', 1, even),
      question('q5', 1, even),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ severity: 'error', file: FILE, slug: 'example' });
    expect(issues[0]!.reason).toMatch(/only 2 answer position\(s\) \(option 1, 2\)/);
  });

  it('fails when the right answer is the longest option in three questions, not in two', () => {
    const twice = [
      question('q1', 0, [40, 20, 20, 20]),
      question('q2', 1, [20, 40, 20, 20]),
      question('q3', 2, even),
      question('q4', 3, even),
      question('q5', 0, even),
    ];
    expect(run(twice)).toEqual([]);
    const thrice = [...twice.slice(0, 4), question('q5', 0, [40, 20, 20, 20])];
    const issues = run(thrice);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.severity).toBe('error');
    expect(issues[0]!.reason).toMatch(/longest option in 3 of 5 questions \(q1, q2, q5\)/);
  });

  it('only warns when the right answer is the shortest option in three questions', () => {
    const issues = run([
      question('q1', 0, [10, 20, 20, 20]),
      question('q2', 1, [20, 10, 20, 20]),
      question('q3', 2, [20, 20, 10, 20]),
      question('q4', 3, even),
      question('q5', 0, even),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0]!.severity).toBe('warning');
    expect(issues[0]!.reason).toMatch(/shortest option in 3 of 5 questions/);
  });

  it('reports both problems in one quiz', () => {
    const issues = run([
      question('q1', 0, [40, 20, 20]),
      question('q2', 0, [40, 20, 20]),
      question('q3', 0, [40, 20, 20]),
      question('q4', 1, [20, 40, 20]),
      question('q5', 1, [20, 40, 20]),
    ]);
    expect(issues.map((issue) => issue.severity)).toEqual(['error', 'error']);
  });

  it('turns failures into warnings for a grandfathered quiz that is unchanged', () => {
    const quiz = [
      question('q1', 0, [40, 20, 20]),
      question('q2', 0, [40, 20, 20]),
      question('q3', 1, [20, 40, 20]),
      question('q4', 1, [20, 40, 20]),
      question('q5', 1, even),
    ];
    const issues = run(quiz, { [FILE]: quizFingerprint(quiz) });
    expect(issues).toHaveLength(2);
    expect(issues.every((issue) => issue.severity === 'warning')).toBe(true);
    expect(issues[0]!.reason).toMatch(/Written before the quiz rule of 20 December 2026/);
  });

  it('fails a grandfathered lesson again once its options or answers change', () => {
    const quiz = [
      question('q1', 0, [40, 20, 20]),
      question('q2', 0, [40, 20, 20]),
      question('q3', 1, [20, 40, 20]),
      question('q4', 1, [20, 40, 20]),
      question('q5', 1, even),
    ];
    const baseline = { [FILE]: quizFingerprint(quiz) };
    const changed = [...quiz.slice(0, 4), question('q5', 0, [40, 20, 20, 20])];
    expect(run(changed, baseline).every((issue) => issue.severity === 'error')).toBe(true);
    // The exemption is per file: the same quiz in another file fails.
    const issues: AcademyContentIssue[] = [];
    checkQuizBalance(quiz, 'lessons/plumbing/other.en.json', issues, {}, baseline);
    expect(issues.every((issue) => issue.severity === 'error')).toBe(true);
  });
});

describe('quiz balance: whole content check', () => {
  it('fails a copied fixture lesson whose answers sit in two positions', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-quiz-balance-'));
    try {
      fs.cpSync(fixtureRoot, dir, { recursive: true });
      for (const locale of ['en', 'ar'] as const) {
        const file = path.join(dir, 'lessons', 'plumbing', `fixture-water-awareness.${locale}.json`);
        const lesson = JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
        // Move every right answer to option 1 or 2, keeping each question's meaning.
        lesson.quiz = lesson.quiz.map((item, index) => {
          const target = index % 2;
          const options = [...item.options];
          [options[target], options[item.answer]] = [options[item.answer]!, options[target]!];
          return { ...item, options, answer: target };
        });
        fs.writeFileSync(file, `${JSON.stringify(lesson, null, 2)}\n`);
      }
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(false);
      const failures = result.issues.filter((issue) => /^Quiz balance:/.test(issue.reason));
      expect(failures.map((issue) => `${issue.file} ${issue.severity}`)).toEqual([
        'lessons/plumbing/fixture-water-awareness.ar.json error',
        'lessons/plumbing/fixture-water-awareness.en.json error',
      ]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('keeps the good fixture balanced in both languages', () => {
    const result = checkAcademyContent(fixtureRoot);
    expect(result.issues.filter((issue) => /^Quiz balance:/.test(issue.reason))).toEqual([]);
  });

  it('has no quiz balance failures on main, and warnings only for grandfathered lessons', () => {
    const result = checkAcademyContent(contentRoot);
    const balance = result.issues.filter((issue) => /^Quiz balance:/.test(issue.reason));
    expect(balance.filter((issue) => issue.severity === 'error')).toEqual([]);
    for (const issue of balance.filter((item) => !/shortest option/.test(item.reason))) {
      expect(Object.keys(QUIZ_BALANCE_BASELINE)).toContain(issue.file);
    }
  });

  it('lists only lessons that exist, are unchanged and still break the rule', () => {
    for (const [file, fingerprint] of Object.entries(QUIZ_BALANCE_BASELINE)) {
      const full = path.join(contentRoot, file);
      expect(fs.existsSync(full), `${file} is missing; remove it from the baseline`).toBe(true);
      const lesson = lessonContentSchema.parse(JSON.parse(fs.readFileSync(full, 'utf8')));
      expect(quizFingerprint(lesson.quiz), `${file} changed; it must now pass the quiz rule`).toBe(fingerprint);
      const balance = quizBalance(lesson.quiz);
      expect(
        balance.positions.length < 3 || balance.longest.length >= 3,
        `${file} now follows the quiz rule; remove it from the baseline`,
      ).toBe(true);
    }
  });
});
