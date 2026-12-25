// Practical tasks (practicals.json) and module-test shapes, task 21. Kept apart from
// types.ts so each file keeps one job; types.ts must not import this file.
import { z } from '@/lib/zod';
import type { LocalizedText } from '@/db/schema';
import {
  localizedTextSchema,
  nonEmptyString,
  slugSchema,
  type AcademyLevelNumber,
  type QuizQuestionPublic,
} from './types';

export type PracticalLocalizedList = {
  en: string[];
  ar: string[];
};

export type PracticalTask = {
  id: string;
  field: string;
  level: AcademyLevelNumber;
  moduleSlug: string;
  title: LocalizedText;
  description: LocalizedText;
  instructions: PracticalLocalizedList;
  requiredPhotos: PracticalLocalizedList;
  markingList: PracticalLocalizedList;
};

// The five launch fields, which came first. Since 21 December 2026 (owner's decision) every
// academy field has practicals; this list now only puts the launch fields first in the
// picture queue. The content check ties each practical's field to its module's field.
export const PRACTICAL_FIELDS = [
  'automotive',
  'plumbing',
  'appliances',
  'electrical',
  'agriculture',
] as const;

export const practicalListSchema = z
  .object({
    en: z.array(nonEmptyString).min(1),
    ar: z.array(nonEmptyString).min(1),
  })
  .strict();

export const practicalTaskSchema = z
  .object({
    id: slugSchema,
    field: slugSchema,
    level: z.union([z.literal(1), z.literal(2)]),
    moduleSlug: slugSchema,
    title: localizedTextSchema,
    description: localizedTextSchema,
    instructions: practicalListSchema,
    requiredPhotos: practicalListSchema,
    markingList: practicalListSchema,
  })
  .strict();

export const practicalsFileSchema = z
  .object({
    version: z.number().int().min(1),
    practicals: z.array(practicalTaskSchema).min(1),
  })
  .strict();

export type PracticalsFile = z.infer<typeof practicalsFileSchema>;

export type ModuleTestQuestionPublic = QuizQuestionPublic & {
  lessonId: string;
};

export type ModuleTestResponse = {
  testId: string;
  questions: ModuleTestQuestionPublic[];
};

export type ModuleTestResult = {
  testId: string;
  score: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  results: Array<{
    questionId: string;
    lessonId: string;
    selectedDisplayIndex: number;
    correctDisplayIndex: number;
    correctAnswerText: string;
    correct: boolean;
    explanation: string;
  }>;
};
