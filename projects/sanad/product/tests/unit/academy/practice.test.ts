import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkAcademyContent } from '@/modules/academy/content-checks';
import {
  assignLabel,
  createLabelAssignment,
  firstUnassignedPart,
  isLabelingCorrect,
  isOrderCorrect,
  moveOrderItem,
  shuffleLabels,
  shuffleOrder,
} from '@/modules/academy/practice';
import {
  gradeModuleTest,
  moduleTestAvailability,
} from '@/modules/academy/module-test';
import type { LessonContent, QuizQuestion } from '@/modules/academy/types';

const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');

function tempFixture(name: string): string {
  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', name));
  fs.cpSync(fixtureRoot, dir, { recursive: true });
  return dir;
}

function editExercise(
  dir: string,
  locale: 'en' | 'ar',
  edit: (lesson: LessonContent) => void,
): void {
  const file = path.join(
    dir,
    'lessons',
    'plumbing',
    `fixture-water-awareness.${locale}.json`,
  );
  const lesson = JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
  edit(lesson);
  fs.writeFileSync(file, `${JSON.stringify(lesson, null, 2)}\n`);
}

describe('academy final content checks and practicals', () => {
  it('catches scanClaims-only values and Arabic-Indic digits, not ordinary counts', () => {
    const dir = tempFixture('academy-claims-scan-');
    try {
      editExercise(dir, 'en', (lesson) => {
        lesson.intro += ' Set the gap to 0.8 mm.';
      });
      const gap = checkAcademyContent(dir);
      expect(gap.ok).toBe(false);
      expect(gap.issues.some((issue) => /0\.8 mm/.test(issue.reason))).toBe(true);

      editExercise(dir, 'en', (lesson) => {
        lesson.intro = lesson.intro.replace(' Set the gap to 0.8 mm.', ' Use an M8 bolt.');
      });
      const fastener = checkAcademyContent(dir);
      expect(fastener.ok).toBe(false);
      expect(fastener.issues.some((issue) => /M8/.test(issue.reason))).toBe(true);

      editExercise(dir, 'en', (lesson) => {
        lesson.intro = lesson.intro.replace(' Use an M8 bolt.', ' Use 3 steps for 2 people; lasts 10 minutes.');
      });
      const ordinary = checkAcademyContent(dir);
      expect(ordinary.ok).toBe(true);

      editExercise(dir, 'ar', (lesson) => {
        lesson.intro += ' شد بعزم ٢٥ نيوتن متر.';
      });
      const arabic = checkAcademyContent(dir);
      expect(arabic.ok).toBe(false);
      expect(arabic.issues.some((issue) => /٢٥ نيوتن متر/.test(issue.reason))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('fails a new hands-on exercise at high risk and gives the pair the same verdict', () => {
    const dir = tempFixture('academy-safety-high-');
    try {
      editExercise(dir, 'en', (lesson) => {
        lesson.exercise.title = 'Replace the brake pads on the car';
        lesson.exercise.steps = ['Replace the brake pads and bleed the brake line.'];
      });
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(false);
      const safety = result.issues.filter((issue) =>
        /Exercise at risk level/.test(issue.reason),
      );
      expect(safety.some((issue) => issue.file.endsWith('.en.json'))).toBe(true);
      expect(safety.some((issue) => issue.file.endsWith('.ar.json'))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('does not count hands-on wording inside the exercise safety list', () => {
    const dir = tempFixture('academy-safety-list-');
    try {
      editExercise(dir, 'en', (lesson) => {
        lesson.exercise.safety = ['Never replace the brake pads yourself.'];
      });
      editExercise(dir, 'ar', (lesson) => {
        lesson.exercise.safety = ['لا تستبدل فحمات الفرامل بنفسك.'];
      });
      const result = checkAcademyContent(dir);
      expect(result.ok).toBe(true);
      expect(
        result.issues.some((issue) => /Exercise at risk level/.test(issue.reason)),
      ).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('checks the real practicals file with at least 20 tasks and no unit values', () => {
    const result = checkAcademyContent(path.join(process.cwd(), 'content', 'academy'));
    expect(result.ok).toBe(true);
    expect(
      result.issues.some((issue) => issue.file === 'practicals.json' && issue.severity === 'error'),
    ).toBe(false);
    const practicals = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'content', 'academy', 'practicals.json'),
        'utf8',
      ),
    ) as { practicals: Array<{ field: string; moduleSlug: string; requiredPhotos: { en: string[]; ar: string[] }; markingList: { en: string[]; ar: string[] } }> };
    expect(practicals.practicals.length).toBeGreaterThanOrEqual(20);
    const academyFields = (
      JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'content', 'categories.json'), 'utf8'),
      ) as Array<{ slug: string; parentSlug: string | null }>
    )
      .filter((category) => !category.parentSlug)
      .map((category) => category.slug);
    for (const practical of practicals.practicals) {
      // Every academy field may have practicals (owner's decision, 21 December 2026).
      expect(academyFields).toContain(practical.field);
      expect(practical.requiredPhotos.en.length).toBe(practical.requiredPhotos.ar.length);
      expect(practical.markingList.en.length).toBe(practical.markingList.ar.length);
      expect(practical.markingList.en.length).toBeGreaterThanOrEqual(3);
      expect(practical.markingList.en.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('academy practice helpers', () => {
  it('shuffles deterministically, never leaves the identity order, and moves items', () => {
    const first = shuffleOrder(5, 'lesson-id', 'order:1');
    const second = shuffleOrder(5, 'lesson-id', 'order:1');
    expect(first).toEqual(second);
    expect(isOrderCorrect(first)).toBe(false);
    expect([...first].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
    const moved = moveOrderItem(first, 0, 2);
    expect(moved[2]).toBe(first[0]);
    expect(isOrderCorrect([0, 1, 2])).toBe(true);
  });

  it('checks label parts assignment and returns null when all parts are assigned', () => {
    const parts = [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta' },
    ];
    const shuffled = shuffleLabels(parts, 'seed', 'labels');
    expect(shuffled.map((item) => item.id).sort()).toEqual(['a', 'b']);
    let assignment = createLabelAssignment(parts);
    expect(firstUnassignedPart(parts, assignment)).toBe('a');
    assignment = assignLabel(parts, assignment, 'a', 'a');
    expect(firstUnassignedPart(parts, assignment)).toBe('b');
    expect(isLabelingCorrect(parts, assignment)).toBe(false);
    assignment = assignLabel(parts, assignment, 'b', 'b');
    expect(firstUnassignedPart(parts, assignment)).toBeNull();
    expect(isLabelingCorrect(parts, assignment)).toBe(true);
    // Assigning the same label to another part clears its previous use.
    assignment = assignLabel(parts, assignment, 'a', 'b');
    expect(assignment.b).toBeNull();
    expect(assignment.a).toBe('b');
  });

  it('applies the 75 percent boundary for module tests', () => {
    const questions: QuizQuestion[] = Array.from({ length: 8 }, (_, index) => ({
      id: `q${index + 1}`,
      question: `Question ${index + 1}`,
      options: ['A', 'B', 'C'],
      answer: 1,
      explanation: 'Because B.',
    }));
    const grading = questions.map((question) => ({
      ref: `lesson:${question.id}`,
      lessonId: 'lesson',
      question,
      optionOrder: [0, 1, 2],
    }));
    const six = Object.fromEntries(
      questions.map((question, index) => [question.id, index < 6 ? 1 : 0]),
    );
    const sixCorrect = gradeModuleTest(
      grading.map((item, index) => ({ ...item, ref: `lesson:q${index + 1}` })),
      Object.fromEntries(
        Object.entries(six).map(([key, value]) => [`lesson:${key}`, value]),
      ),
    );
    expect(sixCorrect.passed).toBe(true);
    expect(sixCorrect.score).toBe(75);
    const five = Object.fromEntries(
      questions.map((question, index) => [`lesson:${question.id}`, index < 5 ? 1 : 0]),
    );
    const fiveCorrect = gradeModuleTest(grading, five);
    expect(fiveCorrect.passed).toBe(false);
    expect(fiveCorrect.score).toBe(63);
    expect(moduleTestAvailability([5, 5, 5]).available).toBe(true);
    expect(moduleTestAvailability([5, 5]).eligibleQuestions).toBe(6);
    expect(moduleTestAvailability([5, 5]).available).toBe(false);
  });
});
