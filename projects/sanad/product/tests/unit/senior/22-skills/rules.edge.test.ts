import { describe, expect, it } from 'vitest';
import {
  computeSkillLevel,
  evaluateCompetency,
  formatPublicCode,
  hasCategoryActivity,
  hasCompetencyDemonstrated,
  isModuleDone,
  isValidPublicCodeFormat,
  nextLevelFor,
  normalizePublicCode,
  remainingCount,
  selectTopCategories,
  type SkillLevelFacts,
} from '@/modules/skills/rules';
import type { SkillCategoryProfile } from '@/modules/skills/types';

function facts(overrides: Partial<SkillLevelFacts> = {}): SkillLevelFacts {
  return {
    finishedLessons: 0,
    startedProjects: 0,
    completedProjects: 0,
    solvedProjects: 0,
    levelsDone: {},
    approvedPracticals: 0,
    ...overrides,
  };
}

describe('senior skill level boundaries', () => {
  it('keeps one fact short of every higher level below that level', () => {
    const cases: Array<[string, SkillLevelFacts, string]> = [
      ['nothing stored', facts(), 'not_started'],
      ['one finished lesson', facts({ finishedLessons: 1 }), 'beginner'],
      ['one started project', facts({ startedProjects: 1 }), 'beginner'],
      [
        'two lessons and one completed project is still beginner',
        facts({ finishedLessons: 2, completedProjects: 1 }),
        'beginner',
      ],
      [
        'three lessons without a completed project is still beginner',
        facts({ finishedLessons: 3, completedProjects: 0 }),
        'beginner',
      ],
      [
        'three lessons plus one completed project is developing',
        facts({ finishedLessons: 3, completedProjects: 1 }),
        'developing',
      ],
      ['level 1 done is developing', facts({ levelsDone: { 1: true } }), 'developing'],
      [
        'levels 1 and 2 done with one solved project stay developing',
        facts({ levelsDone: { 1: true, 2: true }, solvedProjects: 1 }),
        'developing',
      ],
      [
        'level 1 done with many solved projects but level 2 missing stays developing',
        facts({ levelsDone: { 1: true }, solvedProjects: 10, approvedPracticals: 5 }),
        'developing',
      ],
      [
        'levels 1 and 2 done with two solved projects is intermediate',
        facts({ levelsDone: { 1: true, 2: true }, solvedProjects: 2 }),
        'intermediate',
      ],
      [
        'levels 1-3 done, three solved projects and one practical stay intermediate',
        facts({
          levelsDone: { 1: true, 2: true, 3: true },
          solvedProjects: 3,
          approvedPracticals: 1,
        }),
        'intermediate',
      ],
      [
        'levels 1-3 done, four solved projects and no practical stay intermediate',
        facts({
          levelsDone: { 1: true, 2: true, 3: true },
          solvedProjects: 4,
          approvedPracticals: 0,
        }),
        'intermediate',
      ],
      [
        'levels 1-3 done, four solved projects and one practical is advanced',
        facts({
          levelsDone: { 1: true, 2: true, 3: true },
          solvedProjects: 4,
          approvedPracticals: 1,
        }),
        'advanced',
      ],
    ];
    for (const [label, input, expected] of cases) {
      expect(computeSkillLevel(input), label).toBe(expected);
    }
  });

  it('never lets lesson or quiz completion alone pass Developing', () => {
    const lessonsOnly = facts({
      finishedLessons: 400,
      startedProjects: 0,
      completedProjects: 0,
      solvedProjects: 0,
      levelsDone: { 1: true, 2: true, 3: true, 4: true },
      approvedPracticals: 0,
    });
    expect(computeSkillLevel(lessonsOnly)).toBe('developing');
    expect(
      computeSkillLevel({ ...lessonsOnly, finishedLessons: 400, solvedProjects: 2 }),
    ).toBe('intermediate');
    expect(
      computeSkillLevel({
        ...lessonsOnly,
        solvedProjects: 2,
        approvedPracticals: 1,
      }),
    ).toBe('intermediate');
  });

  it('treats empty, negative, fractional and non-finite counts as nothing stored', () => {
    expect(
      computeSkillLevel(
        facts({
          finishedLessons: -5,
          startedProjects: -1,
          completedProjects: Number.NaN,
          solvedProjects: Number.POSITIVE_INFINITY,
          approvedPracticals: Number.NEGATIVE_INFINITY,
        }),
      ),
    ).toBe('not_started');
    expect(computeSkillLevel(facts({ finishedLessons: 0.9 }))).toBe('not_started');
    expect(
      computeSkillLevel(
        facts({
          finishedLessons: 2.9,
          completedProjects: 1,
        }),
      ),
    ).toBe('beginner');
    expect(
      computeSkillLevel(
        facts({
          finishedLessons: 3.9,
          completedProjects: 1,
        }),
      ),
    ).toBe('developing');
    expect(
      computeSkillLevel(
        facts({
          finishedLessons: 3,
          completedProjects: 0.9,
        }),
      ),
    ).toBe('beginner');
  });

  it('requires written lessons and a finish or test-out for a module to count', () => {
    const cases: Array<[Parameters<typeof isModuleDone>[0], boolean]> = [
      [{ finished: true, testedOut: false, writtenLessons: 0 }, false],
      [{ finished: false, testedOut: true, writtenLessons: 0 }, false],
      [{ finished: false, testedOut: false, writtenLessons: 3 }, false],
      [{ finished: true, testedOut: false, writtenLessons: 1 }, true],
      [{ finished: false, testedOut: true, writtenLessons: 1 }, true],
      [{ finished: true, testedOut: true, writtenLessons: 2 }, true],
      [{ finished: true, testedOut: false, writtenLessons: -1 }, false],
    ];
    for (const [input, expected] of cases) {
      expect(isModuleDone(input)).toBe(expected);
    }
  });

  it('maps each level to the next and maps advanced to null', () => {
    expect(nextLevelFor('not_started')).toBe('beginner');
    expect(nextLevelFor('beginner')).toBe('developing');
    expect(nextLevelFor('developing')).toBe('intermediate');
    expect(nextLevelFor('intermediate')).toBe('advanced');
    expect(nextLevelFor('advanced')).toBeNull();
  });
});

describe('senior competency boundaries', () => {
  it('requires three approved tasks, one level 2 task and two distinct reviewers when two reviewers exist', () => {
    const good = [
      { level: 1, reviewerIds: ['reviewer-a'] },
      { level: 1, reviewerIds: ['reviewer-a'] },
      { level: 2, reviewerIds: ['reviewer-b'] },
    ];
    expect(
      evaluateCompetency({ approvedTasks: good, otherReviewerCount: 2 }),
    ).toMatchObject({
      demonstrated: true,
      approvedTaskCount: 3,
      hasLevel2OrAbove: true,
      distinctReviewers: 2,
      requiredReviewers: 2,
    });
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: good.slice(0, 2),
        otherReviewerCount: 2,
      }),
    ).toBe(false);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: good.map((task) => ({ ...task, level: 1 })),
        otherReviewerCount: 2,
      }),
    ).toBe(false);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: [
          { level: 1, reviewerIds: ['reviewer-a'] },
          { level: 2, reviewerIds: ['reviewer-a'] },
          { level: 2, reviewerIds: ['reviewer-a'] },
        ],
        otherReviewerCount: 2,
      }),
    ).toBe(false);
  });

  it('requires one reviewer when only one exists and ignores blank reviewer ids', () => {
    const tasks = [
      { level: 1, reviewerIds: ['reviewer-a'] },
      { level: 2, reviewerIds: ['reviewer-a'] },
      { level: 1, reviewerIds: ['reviewer-a'] },
    ];
    expect(
      evaluateCompetency({ approvedTasks: tasks, otherReviewerCount: 1 }),
    ).toMatchObject({ demonstrated: true, requiredReviewers: 1 });
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: tasks.map((task) => ({ ...task, reviewerIds: [] })),
        otherReviewerCount: 1,
      }),
    ).toBe(false);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: [
          { level: 1, reviewerIds: ['   '] },
          { level: 2, reviewerIds: [''] },
          { level: 2, reviewerIds: [] },
        ],
        otherReviewerCount: 1,
      }),
    ).toBe(false);
  });

  it('ignores duplicate reviewer ids on the same task', () => {
    const tasks = [
      { level: 1, reviewerIds: ['r1', 'r1'] },
      { level: 2, reviewerIds: ['r1', 'r1'] },
      { level: 1, reviewerIds: ['r1'] },
    ];
    expect(
      hasCompetencyDemonstrated({ approvedTasks: tasks, otherReviewerCount: 2 }),
    ).toBe(false);
  });
});

describe('senior public code helpers', () => {
  it('normalises spacing, dashes, invisible marks, full-width forms and Arabic or Persian digits', () => {
    expect(normalizePublicCode('k7m2 pq9x 4rtz')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('k7m2\tpq9x\n4rtz')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K7M2-PQ9X-4RTZ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K7M2–PQ9X—4RTZ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K7M2−PQ9X-4RTZ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode(' K7M2\u200bPQ9X\u200f4RTZ\ufeff ')).toBe(
      'K7M2PQ9X4RTZ',
    );
    expect(normalizePublicCode('Ｋ７Ｍ２ＰＱ９Ｘ４ＲＴＺ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K٧M٢PQ٩X٤RTZ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K۷M۲PQ۹X۴RTZ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K7M2_PQ9X-4RTZ')).toBe('K7M2_PQ9X4RTZ');
    expect(normalizePublicCode('')).toBe('');
    expect(normalizePublicCode(42 as unknown as string)).toBe('');
  });

  it('accepts only twelve unambiguous characters after normalisation', () => {
    expect(isValidPublicCodeFormat('k7m2-pq9x 4rtz')).toBe(true);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RT0')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTO')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RT1')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTI')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTL')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RT')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTZA')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2_PQ9X4RTZ')).toBe(false);
    expect(isValidPublicCodeFormat('   ')).toBe(false);
    expect(isValidPublicCodeFormat(12 as unknown as string)).toBe(false);
  });

  it('formats codes in groups of four and keeps invalid input harmless', () => {
    expect(formatPublicCode('k7m2pq9x4rtz')).toBe('K7M2-PQ9X-4RTZ');
    expect(formatPublicCode(' K7M2-PQ9X 4RTZ ')).toBe('K7M2-PQ9X-4RTZ');
    expect(formatPublicCode('')).toBe('');
    expect(formatPublicCode(null as unknown as string)).toBe('');
  });
});

function category(
  slug: string,
  level: SkillCategoryProfile['level'],
  options: {
    approved?: number;
    started?: number;
    completed?: number;
    solved?: number;
    finishedModules?: number;
    testedOutModules?: number;
  } = {},
): SkillCategoryProfile {
  const finished = Array.from({ length: options.finishedModules ?? 0 }, (_, i) => ({
    courseId: `${slug}-f-${i}`,
    slug: `${slug}-f-${i}`,
    level: 1,
    title: { en: `Finished ${i}`, ar: `مكتمل ${i}` },
  }));
  const testedOut = Array.from(
    { length: options.testedOutModules ?? 0 },
    (_, i) => ({
      courseId: `${slug}-t-${i}`,
      slug: `${slug}-t-${i}`,
      level: 1,
      title: { en: `Tested ${i}`, ar: `مجتاز ${i}` },
    }),
  );
  const approvedTasks = Array.from({ length: options.approved ?? 0 }, (_, i) => ({
    submissionId: `${slug}-s-${i}`,
    taskId: `${slug}-task-${i}`,
    title: { en: `Task ${i}`, ar: `مهمة ${i}` },
    level: 1,
    field: slug,
    approvedAt: null,
    reviewerIds: [],
    publicCode: null,
    achievementId: null,
  }));
  return {
    slug,
    icon: 'wrench',
    name: { en: slug, ar: slug },
    description: { en: slug, ar: slug },
    level,
    levelsDone: { '1': false, '2': false, '3': false, '4': false },
    modules: [],
    finishedModules: finished,
    testedOutModules: testedOut,
    projects: {
      started: options.started ?? 0,
      completed: options.completed ?? 0,
      solved: options.solved ?? 0,
    },
    approvedTasks,
    competency: {
      demonstrated: false,
      tasks: approvedTasks,
      requiredApprovedTasks: 3,
      requiredLevel2Task: true,
      requiredReviewers: 1,
      distinctReviewers: 0,
      hasLevel2OrAbove: false,
      missing: [],
    },
    nextStep: { targetKind: 'none', targetLevel: null, missing: [], href: null },
    isPublic: false,
  };
}

describe('senior top category selection', () => {
  it('filters categories with no activity and sorts by level then approved tasks then slug', () => {
    const categories = [
      category('quiet', 'not_started'),
      category('pipes', 'developing', { approved: 1 }),
      category('wires', 'developing', { approved: 3 }),
      category('engines', 'advanced', { approved: 0 }),
      category('brakes', 'advanced', { approved: 2 }),
      category('gears', 'advanced', { approved: 2 }),
      category('garden', 'beginner', { solved: 1 }),
      category('bath', 'not_started', { finishedModules: 1 }),
    ];
    const before = categories.map((entry) => entry.slug);
    const selected = selectTopCategories(categories, 3);
    expect(selected.map((entry) => entry.slug)).toEqual([
      'brakes',
      'gears',
      'engines',
    ]);
    expect(selectTopCategories(categories, 10).map((entry) => entry.slug)).toEqual([
      'brakes',
      'gears',
      'engines',
      'wires',
      'pipes',
      'garden',
      'bath',
    ]);
    expect(selectTopCategories(categories, 0)).toEqual([]);
    expect(selectTopCategories(categories, -2)).toEqual([]);
    expect(categories.map((entry) => entry.slug)).toEqual(before);
  });

  it('recognises every kind of activity and ignores empty categories', () => {
    expect(hasCategoryActivity(category('a', 'not_started'))).toBe(false);
    expect(hasCategoryActivity(category('b', 'beginner'))).toBe(true);
    expect(hasCategoryActivity(category('c', 'not_started', { approved: 1 }))).toBe(true);
    expect(hasCategoryActivity(category('d', 'not_started', { started: 1 }))).toBe(true);
    expect(hasCategoryActivity(category('e', 'not_started', { completed: 1 }))).toBe(true);
    expect(hasCategoryActivity(category('f', 'not_started', { solved: 1 }))).toBe(true);
    expect(
      hasCategoryActivity(category('g', 'not_started', { finishedModules: 1 })),
    ).toBe(true);
    expect(
      hasCategoryActivity(category('h', 'not_started', { testedOutModules: 1 })),
    ).toBe(true);
  });

  it('clamps remaining counts at zero for empty, negative or non-finite values', () => {
    expect(remainingCount(3, 1)).toBe(2);
    expect(remainingCount(1, 5)).toBe(0);
    expect(remainingCount(0, 0)).toBe(0);
    expect(remainingCount(-2, 0)).toBe(0);
    expect(remainingCount(2, -5)).toBe(2);
    expect(remainingCount(Number.NaN, 1)).toBe(0);
    expect(remainingCount(2, Number.NaN)).toBe(2);
  });
});
