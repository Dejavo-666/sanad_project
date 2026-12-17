import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { isAppError, type AppError } from '@/lib/errors';
import type { Block, LessonContent } from '@/modules/academy/types';
import {
  getEditableLesson,
  publishLesson,
} from '@/modules/lesson-editor/service';
import type { LessonEditorValidationResult } from '@/modules/lesson-editor/types';

const SLUG = 'auto-main-car-parts';

type EditorInput = {
  title: { en: string; ar: string };
  objectives: Array<{ en: string; ar: string }>;
  content: { en: LessonContent; ar: LessonContent };
  note: string;
};

async function seedAdmin(db: Db, suffix = 'admin'): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: `Lesson editor ${suffix}`,
    email: `lesson-editor-${suffix}-${id.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'admin',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function editableInput(db: Db, slug = SLUG): Promise<EditorInput> {
  const editable = await getEditableLesson(slug, db);
  return {
    title: clone(editable.title),
    objectives: clone(editable.objectives),
    content: clone(editable.content),
    note: '',
  };
}

async function captureError(run: () => Promise<unknown>): Promise<AppError> {
  let caught: unknown;
  try {
    await run();
  } catch (error) {
    caught = error;
  }
  expect(isAppError(caught)).toBe(true);
  if (!isAppError(caught)) {
    throw new Error('Expected an AppError.');
  }
  return caught;
}

function issuesOf(error: AppError): LessonEditorValidationResult['errors'] {
  const details = error.details as { errors?: LessonEditorValidationResult['errors'] } | undefined;
  return details?.errors ?? [];
}

function findStepPictureAtStepZero(content: LessonContent): {
  block: Extract<Block, { type: 'steps' | 'order' }>;
  entry: NonNullable<Extract<Block, { type: 'steps' | 'order' }>['pictures']>[number];
  blockIndex: number;
  pictureIndex: number;
} {
  for (let blockIndex = 0; blockIndex < content.blocks.length; blockIndex += 1) {
    const block = content.blocks[blockIndex];
    if (!block || (block.type !== 'steps' && block.type !== 'order')) continue;
    const pictureIndex = (block.pictures ?? []).findIndex((item) => item.step === 0);
    if (pictureIndex >= 0) {
      const entry = block.pictures?.[pictureIndex];
      if (!entry) continue;
      return { block, entry, blockIndex, pictureIndex };
    }
  }
  throw new Error('No step picture at step 0 in fixture lesson.');
}

function findDiagramByDirection(
  content: LessonContent,
  direction: 'horizontal' | 'vertical',
): { block: Extract<Block, { type: 'diagram' }>; index: number } {
  const index = content.blocks.findIndex(
    (block) =>
      block.type === 'diagram' &&
      block.spec.type === 'flow' &&
      block.spec.direction === direction,
  );
  const block = content.blocks[index];
  if (!block || block.type !== 'diagram') {
    throw new Error(`No ${direction} flow diagram found in fixture lesson.`);
  }
  return { block, index };
}

describe('senior lesson editor round 3 normalization follow-up', () => {
  it('refuses a null English content object instead of reusing published content', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content as unknown as Record<string, unknown>).en = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en' || issue.path.startsWith('en.')),
    ).toBe(true);
  });

  it('refuses a null English title instead of reusing the published title', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.title as unknown as Record<string, unknown>).en = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'title.en'),
    ).toBe(true);
  });

  it('refuses a null English intro instead of reusing the published intro', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).intro = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en.intro'),
    ).toBe(true);
  });

  it('refuses a null English recap instead of reusing the published recap', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).recap = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en.recap'),
    ).toBe(true);
  });

  it('refuses a null English minutes value instead of reusing the published minutes', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).minutes = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en.minutes'),
    ).toBe(true);
  });

  it('refuses a null English quiz instead of reusing the published quiz', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).quiz = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en.quiz'),
    ).toBe(true);
  });

  it('refuses a null English keyPoints list instead of reusing the published key points', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).keyPoints = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en.keyPoints'),
    ).toBe(true);
  });

  it('refuses a string exercise safety value instead of dropping the safety list', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en.exercise as unknown as Record<string, unknown>).safety =
      'Always disconnect power before touching the car.';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path === 'en.exercise.safety'),
    ).toBe(true);
  });

  it('refuses a string step number instead of coercing it to step zero', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const location = findStepPictureAtStepZero(input.content.en);
    location.entry.step = '0' as unknown as number;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path ===
          `en.blocks[${location.blockIndex}].pictures[${location.pictureIndex}].step`,
      ),
    ).toBe(true);
  });

  it('allows reordering a diagram block while renaming its heading', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const original = await getEditableLesson(SLUG, db);
    const originalVersion = original.latest.en?.version ?? 1;
    const originalFlow = original.content.en.blocks.find(
      (block): block is Extract<Block, { type: 'diagram' }> =>
        block.type === 'diagram' && block.spec.type === 'flow',
    );
    if (!originalFlow || originalFlow.spec.type !== 'flow') {
      throw new Error('Flow diagram missing.');
    }
    const secondSpec = clone(originalFlow.spec);
    secondSpec.direction = 'vertical';
    secondSpec.nodes = secondSpec.nodes.map((node) => ({
      ...node,
      id: `copy-${node.id}`,
      kind: node.kind === 'part' ? ('control' as const) : node.kind,
    }));
    secondSpec.edges = secondSpec.edges.map((edge) => ({
      ...edge,
      from: `copy-${edge.from}`,
      to: `copy-${edge.to}`,
    }));
    if (secondSpec.notes) {
      secondSpec.notes = Object.fromEntries(
        Object.entries(secondSpec.notes).map(([id, note]) => [`copy-${id}`, note]),
      );
    }
    const secondDiagram: Extract<Block, { type: 'diagram' }> = {
      type: 'diagram',
      heading: 'Second diagram',
      spec: secondSpec,
    };
    for (const locale of ['en', 'ar'] as const) {
      const content = clone(original.content[locale]);
      content.blocks.push(clone(secondDiagram));
      await db
        .update(schema.lessonContents)
        .set({ content: content as unknown as Record<string, unknown> })
        .where(
          and(
            eq(schema.lessonContents.lessonId, original.lessonId),
            eq(schema.lessonContents.locale, locale),
            eq(schema.lessonContents.status, 'published'),
          ),
        );
    }

    const input = await editableInput(db);
    for (const locale of ['en', 'ar'] as const) {
      const blocks = input.content[locale].blocks;
      const horizontal = findDiagramByDirection(input.content[locale], 'horizontal');
      const vertical = findDiagramByDirection(input.content[locale], 'vertical');
      vertical.block.heading = locale === 'en' ? 'Moved diagram' : 'مخطط منقول';
      blocks[horizontal.index] = vertical.block;
      blocks[vertical.index] = horizontal.block;
    }

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.version).toBe(originalVersion + 1);
  });
});
