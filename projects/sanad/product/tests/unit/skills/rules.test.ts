import { describe, expect, it } from 'vitest';
import {
  calculateSkillLevel,
  computeSkillLevel,
  evaluateCompetency,
  formatPublicCode,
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

describe('skill level rules', () => {
  it('computes every boundary from stored facts, one fact short staying below', () => {
    const cases: Array<[string, SkillLevelFacts, string]> = [
      ['nothing at all', facts(), 'not_started'],
      ['one started project', facts({ startedProjects: 1 }), 'beginner'],
      ['one finished lesson', facts({ finishedLessons: 1 }), 'beginner'],
      [
        'two lessons and a completed project',
        facts({ finishedLessons: 2, completedProjects: 1 }),
        'beginner',
      ],
      ['level 1 done', facts({ levelsDone: { 1: true } }), 'developing'],
      [
        'three lessons and one completed project',
        facts({ finishedLessons: 3, completedProjects: 1 }),
        'developing',
      ],
      [
        'level 1 and 2 done, one solved project',
        facts({ levelsDone: { 1: true, 2: true }, solvedProjects: 1 }),
        'developing',
      ],
      [
        'level 1 and 2 done, two solved projects',
        facts({ levelsDone: { 1: true, 2: true }, solvedProjects: 2 }),
        'intermediate',
      ],
      [
        'levels 1-3 done, three solved projects, one approved practical',
        facts({
          levelsDone: { 1: true, 2: true, 3: true },
          solvedProjects: 3,
          approvedPracticals: 1,
        }),
        'intermediate',
      ],
      [
        'levels 1-3 done, four solved projects, no approved practical',
        facts({
          levelsDone: { 1: true, 2: true, 3: true },
          solvedProjects: 4,
          approvedPracticals: 0,
        }),
        'intermediate',
      ],
      [
        'levels 1-3 done, four solved projects, one approved practical',
        facts({
          levelsDone: { 1: true, 2: true, 3: true },
          solvedProjects: 4,
          approvedPracticals: 1,
        }),
        'advanced',
      ],
      [
        'only level 1 and 2 done with projects, not level 3',
        facts({
          levelsDone: { 1: true, 2: true, 4: true },
          solvedProjects: 10,
          approvedPracticals: 5,
        }),
        'intermediate',
      ],
    ];
    for (const [label, input, expected] of cases) {
      expect(computeSkillLevel(input), label).toBe(expected);
      expect(calculateSkillLevel(input), label).toBe(expected);
    }
  });

  it('never lets finished lessons and quizzes alone rise above Developing', () => {
    const allLessons = facts({
      finishedLessons: 200,
      completedProjects: 0,
      levelsDone: { 1: true, 2: true, 3: true, 4: true },
      approvedPracticals: 0,
    });
    expect(computeSkillLevel(allLessons)).toBe('developing');
    expect(
      computeSkillLevel({
        ...allLessons,
        finishedLessons: 200,
        completedProjects: 0,
        solvedProjects: 1,
      }),
    ).toBe('developing');
    expect(
      computeSkillLevel({
        ...allLessons,
        finishedLessons: 200,
        completedProjects: 0,
        solvedProjects: 2,
      }),
    ).toBe('intermediate');
  });

  it('requires written lessons and completion or test-out for a module to count', () => {
    expect(
      isModuleDone({ finished: true, testedOut: false, writtenLessons: 0 }),
    ).toBe(false);
    expect(
      isModuleDone({ finished: false, testedOut: true, writtenLessons: 0 }),
    ).toBe(false);
    expect(
      isModuleDone({ finished: false, testedOut: false, writtenLessons: 3 }),
    ).toBe(false);
    expect(
      isModuleDone({ finished: true, testedOut: false, writtenLessons: 3 }),
    ).toBe(true);
    expect(
      isModuleDone({ finished: false, testedOut: true, writtenLessons: 3 }),
    ).toBe(true);
  });

  it('maps each level to the next one', () => {
    expect(nextLevelFor('not_started')).toBe('beginner');
    expect(nextLevelFor('beginner')).toBe('developing');
    expect(nextLevelFor('developing')).toBe('intermediate');
    expect(nextLevelFor('intermediate')).toBe('advanced');
    expect(nextLevelFor('advanced')).toBeNull();
  });
});

describe('competency rules', () => {
  it('requires three approved tasks, one level 2+, and two reviewers when more than one exists', () => {
    const tasks = [
      { level: 1, reviewerIds: ['r1'] },
      { level: 1, reviewerIds: ['r1'] },
      { level: 2, reviewerIds: ['r2'] },
    ];
    expect(
      hasCompetencyDemonstrated({ approvedTasks: tasks, otherReviewerCount: 2 }),
    ).toBe(true);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: tasks.slice(0, 2),
        otherReviewerCount: 2,
      }),
    ).toBe(false);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: [
          { level: 1, reviewerIds: ['r1'] },
          { level: 1, reviewerIds: ['r1'] },
          { level: 1, reviewerIds: ['r2'] },
        ],
        otherReviewerCount: 2,
      }),
    ).toBe(false);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: [
          { level: 1, reviewerIds: ['r1'] },
          { level: 2, reviewerIds: ['r1'] },
          { level: 2, reviewerIds: ['r1'] },
        ],
        otherReviewerCount: 2,
      }),
    ).toBe(false);
  });

  it('accepts one reviewer when only one reviewer exists and rejects no reviewer', () => {
    const tasks = [
      { level: 1, reviewerIds: ['r1'] },
      { level: 2, reviewerIds: ['r1'] },
      { level: 1, reviewerIds: ['r1'] },
    ];
    expect(
      evaluateCompetency({ approvedTasks: tasks, otherReviewerCount: 1 }),
    ).toMatchObject({ demonstrated: true, requiredReviewers: 1 });
    expect(
      hasCompetencyDemonstrated({ approvedTasks: tasks, otherReviewerCount: 0 }),
    ).toBe(true);
    expect(
      hasCompetencyDemonstrated({
        approvedTasks: tasks.map((task) => ({ ...task, reviewerIds: [] })),
        otherReviewerCount: 1,
      }),
    ).toBe(false);
  });
});

describe('public code and selection helpers', () => {
  it('normalises, validates and formats public codes', () => {
    expect(normalizePublicCode(' k7m2-pq9x 4rtz ')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('k7m2–pq9x\u200f ٤rtz')).toBe('K7M2PQ9X4RTZ');
    expect(normalizePublicCode('K7M2_PQ9X-4RTZ')).toBe('K7M2_PQ9X4RTZ');
    expect(formatPublicCode('K7M2PQ9X4RTZ')).toBe('K7M2-PQ9X-4RTZ');
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTZ')).toBe(true);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RT0')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RT1')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTI')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTL')).toBe(false);
    expect(isValidPublicCodeFormat('short')).toBe(false);
    expect(isValidPublicCodeFormat('K7M2-PQ9X-4RTO')).toBe(false);
  });

  it('selects top three active categories by level then approved tasks', () => {
    const make = (
      slug: string,
      level: SkillCategoryProfile['level'],
      approvedCount: number,
    ): SkillCategoryProfile =>
      ({
        slug,
        level,
        approvedTasks: Array.from({ length: approvedCount }, () => ({
          title: { en: slug, ar: slug },
        })),
        finishedModules: [],
        testedOutModules: [],
        projects: { started: 0, completed: 0, solved: 0 },
      }) as unknown as SkillCategoryProfile;

    const selected = selectTopCategories(
      [
        make('quiet', 'not_started', 0),
        make('auto', 'developing', 1),
        make('plumb', 'developing', 2),
        make('elec', 'advanced', 0),
        make('garden', 'intermediate', 0),
      ],
      3,
    );
    expect(selected.map((entry) => entry.slug)).toEqual([
      'elec',
      'garden',
      'plumb',
    ]);
    expect(remainingCount(4, 1)).toBe(3);
    expect(remainingCount(1, 5)).toBe(0);
  });
});
