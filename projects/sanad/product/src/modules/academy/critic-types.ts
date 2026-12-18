import { z } from 'zod';
import type { Db } from '@/db/client';
import type { LocaleCode } from '@/db/schema';
import type { Ai } from '@/server/ai/types';

export const CRITIC_CATEGORIES = [
  'factual_error',
  'unsafe_advice',
  'missing_safety_step',
  'unclear_step',
  'unsupported_claim',
  'wrong_level',
] as const;

export type CriticCategory = (typeof CRITIC_CATEGORIES)[number];

export const CRITIC_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;
export type CriticSeverity = (typeof CRITIC_SEVERITIES)[number];

export const criticFindingSchema = z.object({
  category: z.enum(CRITIC_CATEGORIES),
  severity: z.enum(CRITIC_SEVERITIES),
  quote: z.string().trim().min(1).max(2000),
  explanation: z.string().trim().min(1).max(2000).optional(),
  message: z.string().trim().min(1).max(2000).optional(),
  note: z.string().trim().min(1).max(2000).optional(),
  suggestion: z.string().trim().max(2000).optional(),
});

export const criticResultSchema = z.object({
  findings: z.array(criticFindingSchema).max(100),
});

export const criticQuizAnswerSchema = z.object({
  questionId: z.string().trim().min(1).optional(),
  id: z.string().trim().min(1).optional(),
  selectedIndex: z.number().int().min(0).optional(),
  answer: z.number().int().min(0).optional(),
  selected: z.number().int().min(0).optional(),
});

export const criticQuizResultSchema = z.object({
  answers: z.array(criticQuizAnswerSchema).max(100),
});

export type CriticResultParsed = z.infer<typeof criticResultSchema>;
export type CriticQuizResultParsed = z.infer<typeof criticQuizResultSchema>;

export type CriticFinding = {
  category: CriticCategory;
  severity: CriticSeverity;
  quote: string;
  explanation: string;
  suggestion?: string;
};

export type CriticQuizAnswer = {
  questionId: string;
  selectedIndex: number;
};

export type CriticLessonOutline = {
  field: string;
  slug: string;
  locale: LocaleCode;
  filePath: string;
  title: { en: string; ar: string };
  level: number;
  moduleSlug: string;
  content: Record<string, unknown>;
};

export type CriticQuizResultItem = {
  questionId: string;
  selectedIndex: number | null;
  correct: boolean | null;
  correctAnswerIndex: number | null;
};

export type CriticLessonReport = {
  slug: string;
  locale: LocaleCode;
  title: string;
  level: number;
  findings: CriticFinding[];
  droppedFindings: number;
  quiz: CriticQuizResultItem[];
  calls: number;
  error: string | null;
};

export type CriticFieldReport = {
  field: string;
  outputPath: string;
  lessons: CriticLessonReport[];
  calls: number;
  stoppedAtCap: boolean;
  spentMicros: number;
  maxMicros: number;
  errors: string[];
};

export type CriticRunResult = {
  fields: CriticFieldReport[];
  files: Array<{ field: string; path: string }>;
  calls: number;
  stoppedAtCap: boolean;
  spentMicros: number;
  maxMicros: number;
  errors: string[];
};

export type RunCriticOptions = {
  ai: Pick<Ai, 'generate'>;
  contentDir: string;
  dataDir: string;
  field?: string | null;
  maxUsd: number;
  db?: Db;
  model?: string;
  chargeEstimated?: boolean;
};
