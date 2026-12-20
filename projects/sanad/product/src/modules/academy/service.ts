import 'server-only';

export { listPracticals } from './service-practicals';
export { listAcademyCategories, listCourses } from './service-catalog';
export { getFieldMap, getCourseBySlug } from './service-field-map';
export { getLesson } from './service-lesson';
export { listRecommendedLessons } from './service-recommendations';
export type { RecommendedUserInput } from './service-recommendations';
export { updateLessonProgress } from './service-progress';
export { getLessonQuizPrompt, submitLessonQuiz } from './service-quiz';
export { getAcademyProgress, getCourseProgress } from './service-academy-progress';
export { getModuleTest, submitModuleTest } from './service-module-test';
export { approveLesson, reportLesson } from './service-approval';
