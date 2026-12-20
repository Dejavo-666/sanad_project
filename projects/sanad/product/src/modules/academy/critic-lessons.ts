import fs from 'node:fs';
import path from 'node:path';
import type { LocaleCode } from '@/db/schema';
import type { CriticLessonOutline } from './critic-types';

function readJsonFile(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
}

type OutlineInfo = {
  field: string;
  level: number;
  moduleSlug: string;
  title: { en: string; ar: string };
};

function loadOutlineInfo(contentDir: string): Map<string, OutlineInfo> {
  const map = new Map<string, OutlineInfo>();
  const recordOutline = (filePath: string, fallbackField?: string): void => {
    if (!fs.existsSync(filePath)) return;
    const raw = readJsonFile(filePath) as {
      categories?: Array<{
        slug?: string;
        levels?: Array<{
          level?: number;
          modules?: Array<{
            slug?: string;
            lessons?: Array<{
              slug?: string;
              title?: { en?: string; ar?: string };
            }>;
          }>;
        }>;
      }>;
    };
    for (const category of raw.categories ?? []) {
      const field = category.slug ?? fallbackField ?? '';
      for (const level of category.levels ?? []) {
        for (const moduleEntry of level.modules ?? []) {
          for (const lesson of moduleEntry.lessons ?? []) {
            if (!lesson.slug) continue;
            map.set(lesson.slug, {
              field,
              level: typeof level.level === 'number' ? level.level : 1,
              moduleSlug: moduleEntry.slug ?? '',
              title: {
                en: lesson.title?.en ?? lesson.slug,
                ar: lesson.title?.ar ?? lesson.slug,
              },
            });
          }
        }
      }
    }
  };
  recordOutline(path.join(contentDir, 'courses.json'));
  const syllabusDir = path.join(contentDir, 'syllabus');
  if (fs.existsSync(syllabusDir)) {
    for (const entry of fs
      .readdirSync(syllabusDir, { withFileTypes: true })
      .filter((item) => item.isFile() && item.name.endsWith('.json'))
      .sort((a, b) => a.name.localeCompare(b.name))) {
      recordOutline(path.join(syllabusDir, entry.name), entry.name.slice(0, -5));
    }
  }
  return map;
}

function listJsonLessonFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...listJsonLessonFiles(full));
    else if (entry.isFile() && /\.(en|ar)\.json$/.test(entry.name)) results.push(full);
  }
  return results;
}

export function discoverCriticLessons(
  contentDir: string,
  field?: string | null,
): CriticLessonOutline[] {
  const lessonsDir = path.join(contentDir, 'lessons');
  if (!fs.existsSync(lessonsDir)) return [];
  const outline = loadOutlineInfo(contentDir);
  const fields = fs
    .readdirSync(lessonsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  if (field && !fields.includes(field)) {
    throw new Error(`Unknown academy field "${field}".`);
  }
  const selectedFields = field ? [field] : fields;
  const lessons: CriticLessonOutline[] = [];
  for (const fieldName of selectedFields) {
    const files = listJsonLessonFiles(path.join(lessonsDir, fieldName));
    for (const filePath of files) {
      const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|ar)\.json$/.exec(
        path.basename(filePath),
      );
      if (!match || !match[1] || !match[2]) continue;
      const slug = match[1];
      const locale = match[2] as LocaleCode;
      const info = outline.get(slug);
      let content: Record<string, unknown>;
      try {
        const parsed = readJsonFile(filePath);
        content =
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : {};
      } catch (error) {
        throw new Error(
          `Invalid lesson JSON in ${filePath}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
      lessons.push({
        field: fieldName,
        slug,
        locale,
        filePath,
        title: info?.title ?? { en: slug, ar: slug },
        level: info?.level ?? 1,
        moduleSlug: info?.moduleSlug ?? '',
        content,
      });
    }
  }
  lessons.sort((a, b) =>
    a.field.localeCompare(b.field) ||
    a.slug.localeCompare(b.slug) ||
    a.locale.localeCompare(b.locale),
  );
  return lessons;
}
