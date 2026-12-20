import type { CourseLessonOutline, LessonContent } from './types';

export type AcademyCheckOptions = {
  field?: string;
  levels?: number[];
  allowUploads?: boolean;
};

export type AcademyContentIssue = {
  file: string;
  reason: string;
  field?: string;
  slug?: string;
  level?: number;
  severity: 'error' | 'warning';
};

export type AcademyCheckedLesson = {
  field: string;
  slug: string;
  level: number;
  moduleSlug: string;
  moduleTitle: { en: string; ar: string };
  dangerous: boolean;
  hasWarning: boolean;
};

export type AcademyCheckResult = {
  ok: boolean;
  issues: AcademyContentIssue[];
  lessons: AcademyCheckedLesson[];
  notWrittenYet: { count: number; slugs: string[] };
};

export type LessonLocation = {
  field: string;
  level: number;
  moduleSlug: string;
  moduleTitle: { en: string; ar: string };
  outline: CourseLessonOutline;
  sourceFile: string;
};

export type LessonPair = Partial<Record<'en' | 'ar', LessonContent>> & {
  files?: Partial<Record<'en' | 'ar', string>>;
};
