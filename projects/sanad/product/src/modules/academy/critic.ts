// Optional AI critic for written academy lessons. Shared by the CLI script and tests.
// This module does not start AI calls by itself and intentionally omits 'server-only'.
export {
  CRITIC_CATEGORIES,
  CRITIC_SEVERITIES,
  criticFindingSchema,
  criticQuizAnswerSchema,
  criticQuizResultSchema,
  criticResultSchema,
} from './critic-types';
export type {
  CriticCategory,
  CriticFieldReport,
  CriticFinding,
  CriticLessonOutline,
  CriticLessonReport,
  CriticQuizAnswer,
  CriticQuizResultItem,
  CriticRunResult,
  CriticSeverity,
  RunCriticOptions,
} from './critic-types';
export {
  buildCriticQuizSystemPrompt,
  buildCriticQuizUserPrompt,
  buildCriticSystemPrompt,
  buildCriticUserPrompt,
} from './critic-prompts';
export {
  collectStringsForQuote,
  filterCriticFindings,
  normalizeCriticText,
  quoteExistsInLesson,
} from './critic-text';
export { discoverCriticLessons } from './critic-lessons';
export { runAcademyCritic, runAcademyCritic as runCritic } from './critic-run';
