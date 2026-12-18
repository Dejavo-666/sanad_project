import { z } from 'zod';
import type {
  LessonProgressStatus,
  LocaleCode,
  LocalizedText,
  TrustLevel,
} from '@/db/schema';
import { diagramSpecSchema } from '@/lib/diagram-spec';
import type { DiagramSpec } from '@/lib/diagram-spec';

export type { DiagramSpec } from '@/lib/diagram-spec';

export type AcademyLevelNumber = 1 | 2 | 3 | 4;

export type PictureCredit = 'ai_illustration' | 'photo' | 'drawing';

export type Picture = {
  brief: string;
  alt: string;
  uploadId?: string;
  credit?: PictureCredit;
};

export type ImageBlock = {
  type: 'image';
  heading: string;
  picture: Picture;
  caption: string;
};

export type StepPicture = {
  step: number;
  picture: Picture;
};

export type TextBlock = {
  type: 'text';
  heading: string;
  body: string;
};

export type StepsBlock = {
  type: 'steps';
  heading: string;
  items: string[];
  pictures?: StepPicture[];
};

export type OrderBlock = {
  type: 'order';
  heading: string;
  items: string[];
  pictures?: StepPicture[];
};

export type WarningBlock = {
  type: 'warning';
  body: string;
};

export type CompareBlock = {
  type: 'compare';
  good: string[];
  bad: string[];
};

export type TermItem = {
  term: string;
  original: string;
  meaning: string;
};

export type TermsBlock = {
  type: 'terms';
  items: TermItem[];
};

export type DiagramBlock = {
  type: 'diagram';
  heading: string;
  spec: DiagramSpec;
};

export type VideoBlock = {
  type: 'video';
  uploadId: string;
  caption: string;
};

export type Block =
  | TextBlock
  | StepsBlock
  | OrderBlock
  | ImageBlock
  | WarningBlock
  | CompareBlock
  | TermsBlock
  | DiagramBlock
  | VideoBlock;

export type LessonExercise = {
  title: string;
  steps: string[];
  doneWhen: string;
  safety: string[];
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type LessonContent = {
  minutes: number;
  recap: string;
  objectiveBlocks: number[];
  intro: string;
  blocks: Block[];
  keyPoints: string[];
  exercise: LessonExercise;
  quiz: QuizQuestion[];
};

/** Quiz question stripped of answer and explanation before sending to the client. */
export type QuizQuestionPublic = {
  id: string;
  question: string;
  options: string[];
};

/** Lesson content safe to send to the browser before quiz submission. */
export type LessonContentPublic = Omit<LessonContent, 'quiz'> & {
  quiz: QuizQuestionPublic[];
};

const nonEmptyString = z.string().trim().min(1);

export const localizedTextSchema = z
  .object({
    en: nonEmptyString,
    ar: nonEmptyString,
  })
  .strict();

const textBlockSchema = z
  .object({
    type: z.literal('text'),
    heading: nonEmptyString,
    body: nonEmptyString,
  })
  .strict();

export const pictureCreditSchema = z.enum([
  'ai_illustration',
  'photo',
  'drawing',
]);

export const pictureSchema = z
  .object({
    brief: nonEmptyString,
    alt: nonEmptyString,
    uploadId: nonEmptyString.optional(),
    credit: pictureCreditSchema.optional(),
  })
  .strict();

export const stepPictureSchema = z
  .object({
    step: z.number().int().min(0),
    picture: pictureSchema,
  })
  .strict();

const stepsBlockSchema = z
  .object({
    type: z.literal('steps'),
    heading: nonEmptyString,
    items: z.array(nonEmptyString).min(1),
    pictures: z.array(stepPictureSchema).optional(),
  })
  .strict();

const orderBlockSchema = z
  .object({
    type: z.literal('order'),
    heading: nonEmptyString,
    items: z.array(nonEmptyString).min(1),
    pictures: z.array(stepPictureSchema).optional(),
  })
  .strict();

const imageBlockSchema = z
  .object({
    type: z.literal('image'),
    heading: nonEmptyString,
    picture: pictureSchema,
    caption: z.string(),
  })
  .strict();

const warningBlockSchema = z
  .object({
    type: z.literal('warning'),
    body: nonEmptyString,
  })
  .strict();

const compareBlockSchema = z
  .object({
    type: z.literal('compare'),
    good: z.array(nonEmptyString).min(1),
    bad: z.array(nonEmptyString).min(1),
  })
  .strict();

const termsBlockSchema = z
  .object({
    type: z.literal('terms'),
    items: z
      .array(
        z
          .object({
            term: nonEmptyString,
            original: nonEmptyString,
            meaning: nonEmptyString,
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

const rawDiagramBlockSchema = z
  .object({
    type: z.literal('diagram'),
    heading: nonEmptyString,
    spec: diagramSpecSchema,
  })
  .strict();

const videoBlockSchema = z
  .object({
    type: z.literal('video'),
    uploadId: nonEmptyString,
    caption: nonEmptyString,
  })
  .strict();

const rawBlockSchema = z.discriminatedUnion('type', [
  textBlockSchema,
  stepsBlockSchema,
  orderBlockSchema,
  imageBlockSchema,
  warningBlockSchema,
  compareBlockSchema,
  termsBlockSchema,
  rawDiagramBlockSchema,
  videoBlockSchema,
]);

export const blockSchema: z.ZodType<Block> = rawBlockSchema.transform(
  (block): Block => {
    if (block.type === 'diagram') {
      return {
        type: 'diagram',
        heading: block.heading,
        spec: block.spec,
      };
    }
    return block;
  },
);

export const quizQuestionSchema = z
  .object({
    id: nonEmptyString,
    question: nonEmptyString,
    options: z.array(nonEmptyString).min(3).max(4),
    answer: z.number().int().min(0),
    explanation: nonEmptyString,
  })
  .strict()
  .refine((item) => item.answer < item.options.length, {
    path: ['answer'],
    message: 'Answer index must be within the options array.',
  });

export const lessonExerciseSchema = z
  .object({
    title: nonEmptyString,
    steps: z.array(nonEmptyString).min(1),
    doneWhen: nonEmptyString,
    safety: z.array(nonEmptyString),
  })
  .strict();

export const lessonContentSchema: z.ZodType<LessonContent> = z
  .object({
    minutes: z.number().int().min(1).max(180),
    // Defaults keep old, quiz-free loader fixtures readable; full content checks
    // require recap text and one objective mapping for published lesson files.
    recap: z.string().default(''),
    objectiveBlocks: z.array(z.number().int().min(0)).default([]),
    intro: nonEmptyString,
    blocks: z.array(blockSchema).min(1),
    keyPoints: z.array(nonEmptyString).min(1),
    exercise: lessonExerciseSchema,
    quiz: z
      .array(quizQuestionSchema)
      .refine((items) => items.length === 0 || (items.length >= 4 && items.length <= 6), {
        message: 'Quiz must either be empty or contain 4 to 6 questions.',
      })
      .refine(
        (items) => new Set(items.map((item) => item.id)).size === items.length,
        {
          message: 'Quiz question ids must be unique.',
        },
      ),
  })
  .strict();

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.');

export const courseLessonOutlineSchema = z
  .object({
    slug: slugSchema,
    title: localizedTextSchema,
    objectives: z.array(localizedTextSchema).min(2).max(4),
    requires: z.array(slugSchema),
    minutes: z.number().int().min(1).max(180),
  })
  .strict();

export const courseModuleOutlineSchema = z
  .object({
    slug: slugSchema,
    title: localizedTextSchema,
    summary: localizedTextSchema,
    lessons: z.array(courseLessonOutlineSchema).min(1),
  })
  .strict();

export const coursesLevelOutlineSchema = z
  .object({
    level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    modules: z.array(courseModuleOutlineSchema).min(1),
  })
  .strict();

export const coursesCategoryOutlineSchema = z
  .object({
    slug: slugSchema,
    levels: z.array(coursesLevelOutlineSchema).min(1),
  })
  .strict();

export const coursesFileSchema = z
  .object({
    version: z.number().int().min(1),
    categories: z.array(coursesCategoryOutlineSchema).min(1),
  })
  .strict();

export type CourseLessonOutline = z.infer<typeof courseLessonOutlineSchema>;
export type CourseModuleOutline = z.infer<typeof courseModuleOutlineSchema>;
export type CoursesLevelOutline = z.infer<typeof coursesLevelOutlineSchema>;
export type CoursesCategoryOutline = z.infer<typeof coursesCategoryOutlineSchema>;
export type CoursesFile = z.infer<typeof coursesFileSchema>;

export const updateProgressSchema = z
  .object({
    blockIndex: z.number().int().min(0).max(500).optional(),
    reachedBlocks: z.array(z.number().int().min(0).max(500)).max(500).optional(),
    markFinished: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.blockIndex !== undefined ||
      data.reachedBlocks !== undefined ||
      data.markFinished !== undefined,
    {
      message: 'Provide at least one progress update field.',
    },
  );

export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;

export const submitQuizSchema = z
  .object({
    seed: z.string().trim().min(1).max(128),
    locale: z.enum(['en', 'ar']).optional(),
    answers: z.record(nonEmptyString, z.number().int().min(0).max(10)),
  })
  .strict();

export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;

export type AcademyCategorySummary = {
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
  levelCount: number;
  moduleCount: number;
  totalLessons: number;
  writtenLessons: number;
  finishedLessons: number;
};

export type CourseLessonListItem = {
  id: string;
  slug: string;
  sort: number;
  title: LocalizedText;
  objectives: LocalizedText[];
  requires: string[];
  minutes: number | null;
  hasContent: boolean;
  status: LessonProgressStatus;
  finished: boolean;
  bestScore: number | null;
};

export type CourseModuleCardData = {
  id: string;
  slug: string;
  categorySlug: string;
  level: AcademyLevelNumber;
  sort: number;
  title: LocalizedText;
  summary: LocalizedText;
  totalLessons: number;
  writtenLessons: number;
  finishedLessons: number;
  totalMinutes: number;
  lessons: CourseLessonListItem[];
  finished: boolean;
  testedOut: boolean;
  testPassed: boolean;
  bestTestScore: number | null;
  testAttempts: number;
  testQuestionCount: number;
  testAvailable: boolean;
};

export type FieldMapLevel = {
  level: AcademyLevelNumber;
  assumedSummary: LocalizedText | null;
  totalLessons: number;
  writtenLessons: number;
  finishedLessons: number;
  modules: CourseModuleCardData[];
};

export type FieldMapData = {
  category: {
    slug: string;
    icon: string;
    name: LocalizedText;
    description: LocalizedText;
  };
  startHereSlug: string | null;
  totalLessons: number;
  writtenLessons: number;
  finishedLessons: number;
  levels: FieldMapLevel[];
};

export type CourseDetailData = {
  course: CourseModuleCardData;
  category: {
    slug: string;
    icon: string;
    name: LocalizedText;
    description: LocalizedText;
  };
  assumedSummary: LocalizedText | null;
  objectives: LocalizedText[];
  practicals: PracticalTask[];
};

export type PrerequisiteLessonItem = {
  slug: string;
  title: LocalizedText;
  level: AcademyLevelNumber;
  hasContent: boolean;
  finished: boolean;
};

export type LessonNavItem = {
  slug: string;
  title: LocalizedText;
  hasContent: boolean;
};

export type LessonProgressView = {
  lessonId: string;
  status: LessonProgressStatus;
  finished: boolean;
  reachedBlocks: number[];
  completedAt: string | null;
};

export type QuizStateView = {
  hasQuiz: boolean;
  seed: string;
  attemptsCount: number;
  bestScore: number | null;
  passed: boolean;
};

export type LessonViewData = {
  id: string;
  slug: string;
  sort: number;
  title: LocalizedText;
  objectives: LocalizedText[];
  minutes: number | null;
  course: {
    id: string;
    slug: string;
    level: AcademyLevelNumber;
    title: LocalizedText;
    summary: LocalizedText;
    categorySlug: string;
  };
  category: {
    slug: string;
    icon: string;
    name: LocalizedText;
  };
  hasContent: boolean;
  content: LessonContentPublic | null;
  contentLocale: LocaleCode | null;
  fallbackFromLocale: LocaleCode | null;
  trust: TrustLevel | null;
  version: number | null;
  requires: PrerequisiteLessonItem[];
  previousLesson: LessonNavItem | null;
  nextLesson: LessonNavItem | null;
  progress: LessonProgressView;
  quizState: QuizStateView;
};

export type RecommendedLessonItem = {
  slug: string;
  title: LocalizedText;
  minutes: number | null;
  level: AcademyLevelNumber;
  courseSlug: string;
  courseTitle: LocalizedText;
  categorySlug: string;
  categoryName: LocalizedText;
  inUserInterests: boolean;
  recommendationReason: 'project' | 'interest' | 'next';
  projectId: string | null;
  projectTitle: string | null;
  projectCategorySlug: string | null;
};

export type QuizQuestionResult = {
  questionId: string;
  selectedDisplayIndex: number;
  correctDisplayIndex: number;
  correctAnswerText: string;
  correct: boolean;
  explanation: string;
};

export const moduleTestSubmitSchema = z
  .object({
    testId: z.string().trim().min(1).max(128),
    answers: z.record(nonEmptyString, z.number().int().min(0).max(10)),
  })
  .strict();

export type ModuleTestSubmitInput = z.infer<typeof moduleTestSubmitSchema>;

export type LessonReportInput = {
  reason?: string;
  details?: string;
  note?: string;
};

export type QuizSubmissionResult = {
  attemptId: string;
  seed: string;
  score: number;
  passed: boolean;
  bestScore: number;
  attemptsCount: number;
  finished: boolean;
  correctCount: number;
  totalCount: number;
  results: QuizQuestionResult[];
  nextAttempt: {
    seed: string;
    questions: QuizQuestionPublic[];
  };
};

export type AcademyProgressSummary = {
  finishedCount: number;
  inProgressCount: number;
  totalWrittenLessons: number;
  lessons: Array<{
    lessonId: string;
    lessonSlug: string;
    courseSlug: string;
    categorySlug: string;
    status: LessonProgressStatus;
    reachedBlocks: number[];
    completedAt: string | null;
    bestScore: number | null;
    attemptsCount: number;
    passed: boolean;
  }>;
  quizAttempts: Array<{
    id: string;
    lessonId: string;
    lessonSlug: string;
    score: number;
    passed: boolean;
    seed: string | null;
    createdAt: string;
  }>;
  modules: CourseProgressModule[];
  finishedModules: string[];
  testedOutModules: string[];
  courseTests: Array<{
    id: string;
    courseId: string;
    courseSlug: string;
    score: number | null;
    passed: boolean | null;
    submittedAt: string | null;
    createdAt: string;
  }>;
};

export type CourseProgressModule = {
  courseId: string;
  id: string;
  courseSlug: string;
  slug: string;
  categorySlug: string;
  level: AcademyLevelNumber;
  title: LocalizedText;
  totalLessons: number;
  writtenLessons: number;
  finishedLessons: number;
  allLessonsFinished: boolean;
  finished: boolean;
  testedOut: boolean;
  testPassed: boolean;
  bestTestScore: number | null;
  testAttempts: number;
  testQuestionCount: number;
  testAvailable: boolean;
};

export type CourseProgressResult = {
  modules: CourseProgressModule[];
  courses: CourseProgressModule[];
  byCourseId: Record<string, CourseProgressModule>;
  bySlug: Record<string, CourseProgressModule>;
  finishedModules: string[];
  testedOutModules: string[];
};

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
    field: z.enum(PRACTICAL_FIELDS),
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
