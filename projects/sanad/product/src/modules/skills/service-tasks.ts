import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  courses,
  practicalTasks,
  projects,
  type LocalizedText,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { logEvent } from '@/server/log';
import {
  getPracticalDefinition,
  listPracticalDefinitions,
  markingCountForDefinition,
} from './practical-definitions';
import {
  parseLocalizedList,
  parseLocalizedText,
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import type {
  LocalizedList,
  PracticalTaskView,
  SkillProjectChoice,
} from './types';

const ensuredForDb = new WeakMap<Db, Promise<void>>();

async function runEnsurePracticalTasks(db: Db): Promise<void> {
  const courseRows = await db
    .select({ id: courses.id, slug: courses.slug })
    .from(courses);
  const courseBySlug = new Map(courseRows.map((row) => [row.slug, row.id]));
  const now = new Date();

  for (const definition of listPracticalDefinitions()) {
    const courseId = courseBySlug.get(definition.moduleSlug);
    if (!courseId) {
      logEvent('warn', 'skills.practical_task_skipped', {
        taskId: definition.id,
        moduleSlug: definition.moduleSlug,
      });
      continue;
    }
    await db
      .insert(practicalTasks)
      .values({
        id: definition.id,
        courseId,
        title: definition.title,
        instructions: definition.instructions,
        rubric: definition.markingList,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: practicalTasks.id,
        set: {
          courseId,
          title: definition.title,
          instructions: definition.instructions,
          rubric: definition.markingList,
          updatedAt: now,
        },
      });
  }
}

export async function ensurePracticalTasks(
  dbOrOptions?: DbOrSkillsOptions,
): Promise<void> {
  const db = dbOrOptions ? await resolveSkillsDb(dbOrOptions) : await getDb();
  const existing = ensuredForDb.get(db);
  if (existing) {
    await existing;
    return;
  }
  const promise = runEnsurePracticalTasks(db).catch((error) => {
    ensuredForDb.delete(db);
    throw error;
  });
  ensuredForDb.set(db, promise);
  await promise;
}

export async function getPracticalTaskView(
  taskId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PracticalTaskView | null> {
  const db = await resolveSkillsDb(dbOrOptions);
  const key = typeof taskId === 'string' ? taskId.trim() : '';
  if (!key) return null;
  await ensurePracticalTasks({ db });

  const [row] = await db
    .select({
      task: practicalTasks,
      courseSlug: courses.slug,
      categorySlug: courses.categorySlug,
      courseLevel: courses.level,
    })
    .from(practicalTasks)
    .innerJoin(courses, eq(practicalTasks.courseId, courses.id))
    .where(eq(practicalTasks.id, key))
    .limit(1);
  if (!row) return null;

  const definition = getPracticalDefinition(key);
  const markingList = definition
    ? parseLocalizedList(definition.markingList)
    : parseLocalizedList(row.task.rubric);
  const instructions = definition
    ? parseLocalizedList(definition.instructions)
    : parseLocalizedList(row.task.instructions);

  return {
    id: row.task.id,
    field: definition?.field ?? row.categorySlug,
    level: definition?.level ?? row.courseLevel,
    moduleSlug: definition?.moduleSlug ?? row.courseSlug,
    courseSlug: row.courseSlug,
    title: parseLocalizedText(row.task.title),
    description: definition
      ? parseLocalizedText(definition.description)
      : null,
    instructions,
    requiredPhotos: definition
      ? parseLocalizedList(definition.requiredPhotos)
      : null,
    markingList,
  };
}

export async function getTaskMarkingList(
  db: Db,
  taskId: string,
): Promise<LocalizedList> {
  const definition = getPracticalDefinition(taskId);
  if (definition) return parseLocalizedList(definition.markingList);
  const [row] = await db
    .select({ rubric: practicalTasks.rubric })
    .from(practicalTasks)
    .where(eq(practicalTasks.id, taskId))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return parseLocalizedList(row.rubric);
}

export async function getTaskMarkingCount(
  db: Db,
  taskId: string,
): Promise<number> {
  const definition = getPracticalDefinition(taskId);
  if (definition) {
    return markingCountForDefinition(definition);
  }
  const list = await getTaskMarkingList(db, taskId);
  return Math.max(list.en.length, list.ar.length);
}

export async function listPracticalTasksForSkills(
  dbOrOptions?: DbOrSkillsOptions,
): Promise<Array<PracticalTaskView & { title: LocalizedText }>> {
  const db = await resolveSkillsDb(dbOrOptions);
  await ensurePracticalTasks({ db });
  const rows = await db
    .select({ id: practicalTasks.id })
    .from(practicalTasks)
    .orderBy(asc(practicalTasks.id));
  const views: Array<PracticalTaskView & { title: LocalizedText }> = [];
  for (const row of rows) {
    const view = await getPracticalTaskView(row.id, { db });
    if (view) views.push(view);
  }
  return views;
}

export async function listProjectChoices(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<SkillProjectChoice[]> {
  const db = await resolveSkillsDb(dbOrOptions);
  return db
    .select({ id: projects.id, title: projects.title })
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(asc(projects.title));
}
