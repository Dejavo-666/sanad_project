import 'server-only';
import type { CourseProgressModule } from '@/modules/academy/types';
import { isModuleDone } from './rules';

export type LevelsDoneMap = Record<'1' | '2' | '3' | '4', boolean>;

export function levelsDoneForCategory(
  modules: readonly Pick<
    CourseProgressModule,
    'categorySlug' | 'level' | 'finished' | 'testedOut' | 'writtenLessons'
  >[],
  categorySlug: string,
): LevelsDoneMap {
  const result: LevelsDoneMap = {
    '1': false,
    '2': false,
    '3': false,
    '4': false,
  };
  for (const level of [1, 2, 3, 4] as const) {
    const levelModules = modules.filter(
      (module) =>
        module.categorySlug === categorySlug && module.level === level,
    );
    result[String(level) as '1' | '2' | '3' | '4'] =
      levelModules.length > 0 &&
      levelModules.every((module) =>
        isModuleDone({
          finished: module.finished,
          testedOut: module.testedOut,
          writtenLessons: module.writtenLessons,
        }),
      );
  }
  return result;
}
