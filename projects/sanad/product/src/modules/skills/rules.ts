// Pure skill level, competency and public-code rules. Safe for server and browser.
import {
  PUBLIC_CODE_ALPHABET_SET,
  PUBLIC_CODE_LENGTH,
  SKILL_LEVEL_RANK,
  type ApprovedTaskSummary,
  type SkillCategoryProfile,
  type SkillLevel,
} from './types';

export type SkillLevelFacts = {
  finishedLessons: number;
  startedProjects: number;
  completedProjects: number;
  solvedProjects: number;
  levelsDone: {
    1?: boolean;
    2?: boolean;
    3?: boolean;
    4?: boolean;
  };
  approvedPracticals: number;
};

export type ModuleDoneFacts = {
  finished: boolean;
  testedOut: boolean;
  writtenLessons: number;
};

export type CompetencyFacts = {
  approvedTasks: ReadonlyArray<
    Pick<ApprovedTaskSummary, 'level' | 'reviewerIds'>
  >;
  otherReviewerCount: number;
};

export type CompetencyResult = {
  demonstrated: boolean;
  approvedTaskCount: number;
  hasLevel2OrAbove: boolean;
  distinctReviewers: number;
  requiredReviewers: number;
  requiredApprovedTasks: number;
};

export const REQUIRED_COMPETENCY_TASKS = 3;
export const REQUIRED_COMPETENCY_LEVEL = 2;

function count(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function levelDone(facts: SkillLevelFacts, level: 1 | 2 | 3 | 4): boolean {
  return facts.levelsDone[level] === true;
}

export function computeSkillLevel(facts: SkillLevelFacts): SkillLevel {
  const finishedLessons = count(facts.finishedLessons);
  const startedProjects = count(facts.startedProjects);
  const completedProjects = count(facts.completedProjects);
  const solvedProjects = count(facts.solvedProjects);
  const approvedPracticals = count(facts.approvedPracticals);

  if (
    levelDone(facts, 1) &&
    levelDone(facts, 2) &&
    levelDone(facts, 3) &&
    solvedProjects >= 4 &&
    approvedPracticals >= 1
  ) {
    return 'advanced';
  }

  if (
    levelDone(facts, 1) &&
    levelDone(facts, 2) &&
    solvedProjects >= 2
  ) {
    return 'intermediate';
  }

  if (
    levelDone(facts, 1) ||
    (finishedLessons >= 3 && completedProjects >= 1)
  ) {
    return 'developing';
  }

  if (finishedLessons >= 1 || startedProjects >= 1) {
    return 'beginner';
  }

  return 'not_started';
}

export const calculateSkillLevel = computeSkillLevel;
export const levelFromFacts = computeSkillLevel;

export function isModuleDone(module: ModuleDoneFacts): boolean {
  return (
    count(module.writtenLessons) > 0 &&
    (module.finished === true || module.testedOut === true)
  );
}

export function evaluateCompetency(facts: CompetencyFacts): CompetencyResult {
  const approvedTaskCount = facts.approvedTasks.length;
  const hasLevel2OrAbove = facts.approvedTasks.some(
    (task) => task.level >= REQUIRED_COMPETENCY_LEVEL,
  );
  const reviewerIds = new Set<string>();
  for (const task of facts.approvedTasks) {
    for (const id of task.reviewerIds) {
      if (typeof id === 'string' && id.trim().length > 0) {
        reviewerIds.add(id);
      }
    }
  }
  const distinctReviewers = reviewerIds.size;
  const otherReviewerCount = count(facts.otherReviewerCount);
  const requiredReviewers = otherReviewerCount > 1 ? 2 : 1;

  const demonstrated =
    approvedTaskCount >= REQUIRED_COMPETENCY_TASKS &&
    hasLevel2OrAbove &&
    distinctReviewers >= requiredReviewers;

  return {
    demonstrated,
    approvedTaskCount,
    hasLevel2OrAbove,
    distinctReviewers,
    requiredReviewers,
    requiredApprovedTasks: REQUIRED_COMPETENCY_TASKS,
  };
}

export function hasCompetencyDemonstrated(
  facts: CompetencyFacts,
): boolean {
  return evaluateCompetency(facts).demonstrated;
}

export function nextLevelFor(level: SkillLevel): SkillLevel | null {
  switch (level) {
    case 'not_started':
      return 'beginner';
    case 'beginner':
      return 'developing';
    case 'developing':
      return 'intermediate';
    case 'intermediate':
      return 'advanced';
    case 'advanced':
      return null;
  }
}

export function normalizePublicCode(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .normalize('NFKC')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06f0-\u06f9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .toUpperCase()
    .replace(/[\s\-\u2010-\u2015\u2212]+/g, '');
}

export function isValidPublicCodeFormat(raw: string): boolean {
  const code = normalizePublicCode(raw);
  if (code.length !== PUBLIC_CODE_LENGTH) return false;
  for (const char of code) {
    if (!PUBLIC_CODE_ALPHABET_SET.has(char)) return false;
  }
  return true;
}

export function formatPublicCode(raw: string): string {
  const code = normalizePublicCode(raw);
  if (code.length === 0) return '';
  const groups: string[] = [];
  for (let index = 0; index < code.length; index += 4) {
    groups.push(code.slice(index, index + 4));
  }
  return groups.join('-');
}

export function categoryActivityScore(category: SkillCategoryProfile): {
  rank: number;
  approved: number;
} {
  return {
    rank: SKILL_LEVEL_RANK[category.level],
    approved: category.approvedTasks.length,
  };
}

export function hasCategoryActivity(category: SkillCategoryProfile): boolean {
  return (
    category.level !== 'not_started' ||
    category.approvedTasks.length > 0 ||
    category.finishedModules.length > 0 ||
    category.testedOutModules.length > 0 ||
    category.projects.started > 0 ||
    category.projects.completed > 0 ||
    category.projects.solved > 0
  );
}

export function selectTopCategories(
  categories: readonly SkillCategoryProfile[],
  limit = 3,
): SkillCategoryProfile[] {
  return [...categories]
    .filter(hasCategoryActivity)
    .sort((left, right) => {
      const leftScore = categoryActivityScore(left);
      const rightScore = categoryActivityScore(right);
      if (leftScore.rank !== rightScore.rank) {
        return rightScore.rank - leftScore.rank;
      }
      if (leftScore.approved !== rightScore.approved) {
        return rightScore.approved - leftScore.approved;
      }
      return left.slug.localeCompare(right.slug);
    })
    .slice(0, Math.max(0, limit));
}

export function remainingCount(required: number, actual: number): number {
  return Math.max(0, count(required) - count(actual));
}
