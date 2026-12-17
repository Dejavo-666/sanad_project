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

async function editableInput(db: Db): Promise<EditorInput> {
  const editable = await getEditableLesson(SLUG, db);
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

function stepPictureLocation(content: LessonContent): {
  blockIndex: number;
  pictureIndex: number;
} {
  for (let blockIndex = 0; blockIndex < content.blocks.length; blockIndex += 1) {
    const block = content.blocks[blockIndex];
    if (
      block &&
      (block.type === 'steps' || block.type === 'order') &&
      (block.pictures?.length ?? 0) > 0
    ) {
      return { blockIndex, pictureIndex: 0 };
    }
  }
  throw new Error('No step picture found in fixture lesson.');
}

function stepPicture(input: EditorInput, locale: 'en' | 'ar') {
  const { blockIndex, pictureIndex } = stepPictureLocation(input.content[locale]);
  const block = input.content[locale].blocks[blockIndex];
  if (!block || (block.type !== 'steps' && block.type !== 'order')) {
    throw new Error('Expected a steps or order block.');
  }
  const entry = block.pictures?.[pictureIndex];
  if (!entry) throw new Error('Expected a step picture entry.');
  return { block, entry, blockIndex, pictureIndex };
}

describe('senior lesson editor publishing validation', () => {
  it('refuses a claim written with lowercase nm, even though the lesson scanner is case-sensitive', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const textBlock = input.content.en.blocks.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') throw new Error('Text block missing.');
    textBlock.body = `${textBlock.body} Tighten it to 45 nm.`;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(error.code).toBe('bad_request');
    expect(
      issuesOf(error).some(
        (issue) => issue.code === 'claim' && issue.message.includes('45 nm'),
      ),
    ).toBe(true);
  });

  it('refuses a claim hidden in a picture brief and reports the picture brief path', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const { entry, blockIndex, pictureIndex } = stepPicture(input, 'en');
    entry.picture.brief = 'Close view of a dry hand tightening a valve to 45 Nm beside a pipe.';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    const issue = issuesOf(error).find(
      (item) =>
        item.code === 'claim' &&
        item.path === `en.blocks[${blockIndex}].pictures[${pictureIndex}].picture.brief`,
    );
    expect(issue).toBeDefined();
    expect(issue?.message).toContain('45 Nm');
  });

  it('allows ordinary counts and a bare number with no unit', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const textBlock = input.content.en.blocks.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') throw new Error('Text block missing.');
    textBlock.body = `${textBlock.body} Repeat the check 3 times and use 25 as an example.`;

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.version).toBeGreaterThan(1);
  });

  it('refuses a picture brief shorter than 20 characters at the picture brief path', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const { entry, blockIndex, pictureIndex } = stepPicture(input, 'en');
    entry.picture.brief = 'Too short';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.code === 'picture_brief_length' &&
          issue.path === `en.blocks[${blockIndex}].pictures[${pictureIndex}].picture.brief`,
      ),
    ).toBe(true);
  });

  it('accepts exactly 20-character brief and 5-character alt text at their limits', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const { entry } = stepPicture(input, 'en');
    entry.picture.brief = 'x'.repeat(20);
    entry.picture.alt = 'y'.repeat(5);

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.version).toBeGreaterThan(1);
  });

  it('requires a picture credit when uploadId is present', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const { entry, blockIndex, pictureIndex } = stepPicture(input, 'en');
    entry.picture.uploadId = crypto.randomUUID();
    delete entry.picture.credit;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.code === 'picture_credit_required' &&
          issue.path === `en.blocks[${blockIndex}].pictures[${pictureIndex}].picture.credit`,
      ),
    ).toBe(true);
  });

  it('refuses a whitespace-only picture uploadId instead of treating the slot as empty', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const { entry, blockIndex, pictureIndex } = stepPicture(input, 'en');
    entry.picture.uploadId = '   ';
    delete entry.picture.credit;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path ===
          `en.blocks[${blockIndex}].pictures[${pictureIndex}].picture.uploadId`,
      ),
    ).toBe(true);
  });

  it('reports a forbidden picture brief word as a warning without blocking publishing', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const { entry } = stepPicture(input, 'en');
    entry.picture.brief =
      'Close view of a valve beside a pipe with text and a label clearly visible.';

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(
      result.warnings.some((warning) => warning.code === 'picture_forbidden_word'),
    ).toBe(true);
  });

  it('rejects a whitespace-only Arabic objective and names the exact field', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.objectives[0]!.ar = ' \t ';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.path === 'objectives.ar.0' && issue.code === 'required',
      ),
    ).toBe(true);
  });

  it('accepts a 200-character note with emoji and rejects 201 characters', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.note = '😀'.repeat(200);

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.note).toBe('😀'.repeat(200));

    const tooLong = clone(input);
    tooLong.note = '😀'.repeat(201);
    const error = await captureError(() => publishLesson(SLUG, tooLong, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.path === 'note' && issue.code === 'note_too_long',
      ),
    ).toBe(true);
  });

  it('refuses extra English blocks when Arabic has not kept the same block structure', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.content.en.blocks.push({
      type: 'text',
      heading: 'Added only in English',
      body: 'This block has no Arabic counterpart yet.',
    });

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.code === 'pair_structure' && issue.path === 'structure.blocks',
      ),
    ).toBe(true);
  });

  it('refuses a quiz whose right answers are all in the same position', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    for (const locale of ['en', 'ar'] as const) {
      for (const question of input.content[locale].quiz) {
        question.answer = 0;
      }
    }

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.code === 'quiz_answer_positions' &&
          (issue.path === 'en.quiz' || issue.path === 'ar.quiz'),
      ),
    ).toBe(true);
  });

  it('allows editing only diagram headings and labels while keeping the shape', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    for (const locale of ['en', 'ar'] as const) {
      const block = input.content[locale].blocks.find((item) => item.type === 'diagram');
      if (!block || block.type !== 'diagram' || block.spec.type !== 'flow') {
        throw new Error('Flow diagram missing.');
      }
      block.heading = locale === 'en' ? 'Edited diagram heading' : 'عنوان مخطط معدل';
      block.spec.nodes[0]!.label = locale === 'en' ? 'Renamed label' : 'تسمية معدلة';
    }

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.version).toBeGreaterThan(1);
  });

  it('refuses replacing a diagram with a new diagram shape', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const sequence: Block = {
      type: 'diagram',
      heading: 'Sequence diagram',
      spec: {
        type: 'sequence',
        boxes: [
          { id: 's1', label: 'One' },
          { id: 's2', label: 'Two' },
          { id: 's3', label: 'Three' },
        ],
      },
    };
    input.content.en.blocks.push(clone(sequence));
    input.content.ar.blocks.push(clone(sequence));

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.code === 'diagram_shape_changed'),
    ).toBe(true);
  });

  it('refuses changing one diagram into the shape of another diagram in the same lesson', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    const originalDiagram = editable.content.en.blocks.find(
      (block): block is Extract<Block, { type: 'diagram' }> =>
        block.type === 'diagram' && block.spec.type === 'flow',
    );
    if (!originalDiagram || originalDiagram.spec.type !== 'flow') {
      throw new Error('Flow diagram missing.');
    }
    const secondSpec = clone(originalDiagram.spec);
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
      const content = clone(editable.content[locale]);
      content.blocks.push(clone(secondDiagram));
      await db
        .update(schema.lessonContents)
        .set({ content: content as unknown as Record<string, unknown> })
        .where(
          and(
            eq(schema.lessonContents.lessonId, editable.lessonId),
            eq(schema.lessonContents.locale, locale),
            eq(schema.lessonContents.status, 'published'),
          ),
        );
    }

    const input = await editableInput(db);
    const flowIndex = input.content.en.blocks.findIndex(
      (block) => block.type === 'diagram' && block.spec.type === 'flow',
    );
    const otherIndex = input.content.en.blocks.findIndex(
      (block) =>
        block.type === 'diagram' &&
        block.spec.type === 'flow' &&
        block.spec.direction === 'vertical',
    );
    if (flowIndex < 0 || otherIndex < 0) throw new Error('Diagrams missing after seed.');
    for (const locale of ['en', 'ar'] as const) {
      const flowBlock = input.content[locale].blocks[flowIndex];
      const otherBlock = input.content[locale].blocks[otherIndex];
      if (
        !flowBlock ||
        !otherBlock ||
        flowBlock.type !== 'diagram' ||
        otherBlock.type !== 'diagram'
      ) {
        throw new Error('Diagram block missing.');
      }
      flowBlock.spec = clone(otherBlock.spec);
    }

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.code === 'diagram_shape_changed' &&
          issue.path === `en.blocks[${flowIndex}].spec`,
      ),
    ).toBe(true);
  });

  it('refuses an English hands-on welding verb in an exercise of a welding lesson', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    await db
      .update(schema.courses)
      .set({ title: { en: 'Welding basics', ar: 'أساسيات اللحام' } })
      .where(eq(schema.courses.id, editable.course.id));
    const input = await editableInput(db);
    input.content.en.exercise.steps[0] = `${input.content.en.exercise.steps[0]} Weld the bracket.`;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.code === 'safety_exercise' && issue.path.startsWith('en.exercise'),
      ),
    ).toBe(true);
  });

  it('refuses an Arabic hands-on welding verb in an exercise of a welding lesson', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    await db
      .update(schema.courses)
      .set({ title: { en: 'Welding basics', ar: 'لحام' } })
      .where(eq(schema.courses.id, editable.course.id));
    const input = await editableInput(db);
    input.content.ar.exercise.steps[0] = `${input.content.ar.exercise.steps[0]} اقطع السلك.`;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.code === 'safety_exercise' && issue.path.startsWith('ar.exercise'),
      ),
    ).toBe(true);
  });

  it('refuses a hands-on electrical verb in a level 3 title or objective', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    await db
      .update(schema.courses)
      .set({ categorySlug: 'electrical', level: 3 })
      .where(eq(schema.courses.id, editable.course.id));
    const input = await editableInput(db);
    input.objectives[0]!.en = 'Install a breaker safely';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.code === 'safety_topic' && issue.path === 'objectives.en.0',
      ),
    ).toBe(true);
  });

  it('refuses a malformed null block instead of silently dropping it', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en.blocks as unknown[]).push(null);
    (input.content.ar.blocks as unknown[]).push(null);

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) => issue.path.startsWith('en.blocks') || issue.path.startsWith('ar.blocks'),
      ),
    ).toBe(true);
  });
});
