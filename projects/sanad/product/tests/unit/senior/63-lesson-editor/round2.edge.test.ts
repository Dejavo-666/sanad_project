import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { isAppError, type AppError } from '@/lib/errors';
import type { Block, LessonContent, PictureCredit } from '@/modules/academy/types';
import { getLesson } from '@/modules/academy/service';
import {
  attachLessonPicture,
  getEditableLesson,
  listLessonVersions,
  listMissingPictures,
  publishLesson,
  saveLessonDraft,
} from '@/modules/lesson-editor/service';
import {
  findPictureInContent,
  parsePictureSlot,
  type LessonEditorValidationResult,
} from '@/modules/lesson-editor/types';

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

function fieldsOf(error: AppError): Array<{ path?: string; code?: string }> {
  const details = error.details as { fields?: Array<{ path?: string; code?: string }> } | undefined;
  return details?.fields ?? [];
}

async function insertImageUpload(db: Db, userId: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.uploads).values({
    id,
    userId,
    kind: 'image',
    mime: 'image/jpeg',
    size: 100,
    storageKey: `${userId}/${id}/file.jpg`,
    thumbKey: null,
    originalName: 'lesson-picture.jpg',
    sha256: `sha-${id}`,
  });
  return id;
}

async function missingItemFor(db: Db) {
  const all = await listMissingPictures({ db, locale: 'en', field: 'automotive', pageSize: 200 });
  const item = all.find((entry) => entry.lesson.slug === SLUG);
  if (!item) throw new Error(`No missing picture item for ${SLUG}.`);
  return item;
}

function findStepPicture(content: LessonContent) {
  for (let blockIndex = 0; blockIndex < content.blocks.length; blockIndex += 1) {
    const block = content.blocks[blockIndex];
    if (
      block &&
      (block.type === 'steps' || block.type === 'order') &&
      (block.pictures?.length ?? 0) > 0
    ) {
      const entry = block.pictures?.[0];
      if (!entry) continue;
      return { block, entry, blockIndex, pictureIndex: 0 };
    }
  }
  throw new Error('No step picture found in fixture lesson.');
}

function findBlock(content: LessonContent, type: Block['type']): { block: Block; index: number } {
  const index = content.blocks.findIndex((block) => block.type === type);
  const block = content.blocks[index];
  if (!block) throw new Error(`No ${type} block found in fixture lesson.`);
  return { block, index };
}

describe('senior lesson editor round 2 follow-up', () => {
  it('refuses swapping the shapes of two diagrams while keeping their headings', async () => {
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
      (block) => block.type === 'diagram' && block.spec.type === 'flow' && block.spec.direction === 'horizontal',
    );
    const otherIndex = input.content.en.blocks.findIndex(
      (block) => block.type === 'diagram' && block.spec.type === 'flow' && block.spec.direction === 'vertical',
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
      const flowSpec = clone(flowBlock.spec);
      const otherSpec = clone(otherBlock.spec);
      flowBlock.spec = otherSpec;
      otherBlock.spec = flowSpec;
    }

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.code === 'diagram_shape_changed' &&
          issue.path === `en.blocks[${flowIndex}].spec`,
      ),
    ).toBe(true);
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.code === 'diagram_shape_changed' &&
          issue.path === `en.blocks[${otherIndex}].spec`,
      ),
    ).toBe(true);
  });

  it('refuses a malformed null step picture entry instead of dropping it', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const enLocation = findStepPicture(input.content.en);
    const arBlock = input.content.ar.blocks[enLocation.blockIndex];
    if (!arBlock || (arBlock.type !== 'steps' && arBlock.type !== 'order')) {
      throw new Error('Arabic step picture block missing.');
    }
    (enLocation.block.pictures as unknown[]).push(null);
    (arBlock.pictures as unknown[]).push(null);

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) =>
        issue.path.startsWith(`en.blocks[${enLocation.blockIndex}].pictures`),
      ),
    ).toBe(true);
  });

  it('refuses a malformed null term item instead of dropping it', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const enTerms = findBlock(input.content.en, 'terms');
    const enBlock = enTerms.block;
    const arBlock = input.content.ar.blocks[enTerms.index];
    if (enBlock.type !== 'terms' || !arBlock || arBlock.type !== 'terms') {
      throw new Error('Terms block missing.');
    }
    (enBlock.items as unknown[]).push(null);
    (arBlock.items as unknown[]).push(null);

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) =>
        issue.path.startsWith(`en.blocks[${enTerms.index}].items`),
      ),
    ).toBe(true);
  });

  it('refuses a malformed objectiveBlocks entry instead of dropping it', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en.objectiveBlocks as unknown[]).push('bad');
    (input.content.ar.objectiveBlocks as unknown[]).push('bad');

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some((issue) => issue.path.startsWith('en.objectiveBlocks')),
    ).toBe(true);
  });

  it('refuses a blocks value that is not an array instead of reusing published blocks', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).blocks = null;
    (input.content.ar as unknown as Record<string, unknown>).blocks = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path.startsWith('en.blocks') || issue.path.startsWith('ar.blocks'),
      ),
    ).toBe(true);
  });

  it('refuses a null exercise instead of reusing the published exercise', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    (input.content.en as unknown as Record<string, unknown>).exercise = null;
    (input.content.ar as unknown as Record<string, unknown>).exercise = null;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path.startsWith('en.exercise') || issue.path.startsWith('ar.exercise'),
      ),
    ).toBe(true);
  });

  it('trims whitespace around a valid picture uploadId before storing it', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const uploadId = await insertImageUpload(db, adminId);
    const input = await editableInput(db);
    const enLocation = findStepPicture(input.content.en);
    enLocation.entry.picture.uploadId = `  ${uploadId}  `;
    enLocation.entry.picture.credit = 'photo';

    const result = await publishLesson(SLUG, input, adminId, db);
    const parsed = parsePictureSlot(
      `steps:${enLocation.blockIndex}:${enLocation.entry.step}`,
    );
    expect(parsed).not.toBeNull();
    const found = parsed ? findPictureInContent(result.content.en, parsed) : null;
    expect(found?.picture.uploadId).toBe(uploadId);
  });

  it('keeps saved draft title and objectives out of the lessons row until publish', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    const input = await editableInput(db);
    input.title = { en: 'Draft only title', ar: 'عنوان مسودة فقط' };
    input.objectives[0] = { en: 'Draft only objective', ar: 'هدف مسودة فقط' };

    await saveLessonDraft(SLUG, input, adminId, db);

    const [row] = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, SLUG))
      .limit(1);
    expect(row?.title).toEqual(editable.title);
    expect(row?.objectives).toEqual(editable.objectives);

    const after = await getEditableLesson(SLUG, db);
    expect(after.title).toEqual(input.title);
    expect(after.objectives).toEqual(input.objectives);
  });

  it('writes draft title and objectives to the lessons row on publish and clears the drafts', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.title = { en: 'Published draft title', ar: 'عنوان المسودة المنشور' };
    input.objectives[0] = { en: 'Published draft objective', ar: 'هدف المسودة المنشور' };
    await saveLessonDraft(SLUG, input, adminId, db);

    const published = await publishLesson(SLUG, input, adminId, db);
    const editable = await getEditableLesson(SLUG, db);

    const [row] = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, SLUG))
      .limit(1);
    expect(row?.title).toEqual(input.title);
    expect(row?.objectives).toEqual(input.objectives);
    expect(editable.drafts.en).toBeNull();
    expect(editable.drafts.ar).toBeNull();

    const [publishedRow] = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.locale, 'en'),
          eq(schema.lessonContents.version, published.version),
        ),
      )
      .limit(1);
    const content = publishedRow?.content as Record<string, unknown> | undefined;
    expect(
      content ? Object.prototype.hasOwnProperty.call(content, '__lessonEditorDraftMeta') : true,
    ).toBe(false);
  });

  it('strips the private draft metadata key from draft content read by the editor', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.title = { en: 'Metadata title', ar: 'عنوان البيانات الوصفية' };
    await saveLessonDraft(SLUG, input, adminId, db);

    const after = await getEditableLesson(SLUG, db);
    for (const locale of ['en', 'ar'] as const) {
      const content = after.drafts[locale]?.content as unknown as
        | Record<string, unknown>
        | undefined;
      expect(content).toBeDefined();
      expect(
        content ? Object.prototype.hasOwnProperty.call(content, '__lessonEditorDraftMeta') : true,
      ).toBe(false);
    }
  });

  it('allows moving a diagram block to a new index without a shape-change error', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const before = await getEditableLesson(SLUG, db);
    const beforeVersion = before.latest.en?.version ?? 1;
    const input = await editableInput(db);
    for (const locale of ['en', 'ar'] as const) {
      const blocks = input.content[locale].blocks;
      const diagramIndex = blocks.findIndex((block) => block.type === 'diagram');
      if (diagramIndex < 0) throw new Error('Diagram block missing.');
      const [moved] = blocks.splice(diagramIndex, 1);
      if (!moved) throw new Error('Diagram block missing.');
      blocks.push(moved);
    }

    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.version).toBe(beforeVersion + 1);
  });

  it('keeps draft title metadata and draft content when a picture is attached from Pictures wanted', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const liveBefore = await getLesson(SLUG, 'en', undefined, db);
    const input = await editableInput(db);
    input.title = { en: 'Draft title survives attach', ar: 'عنوان المسودة يبقى بعد الإرفاق' };
    input.content.en.intro = `${input.content.en.intro} Draft marker kept.`;
    input.content.ar.intro = `${input.content.ar.intro} علامة مسودة محفوظة.`;
    await saveLessonDraft(SLUG, input, adminId, db);

    const item = await missingItemFor(db);
    const uploadId = await insertImageUpload(db, adminId);
    await attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db);

    const after = await getEditableLesson(SLUG, db);
    expect(after.title).toEqual(input.title);
    expect(after.drafts.en?.content.intro).toContain('Draft marker kept.');
    expect(after.drafts.ar?.content.intro).toContain('علامة مسودة محفوظة.');
    const liveAfter = await getLesson(SLUG, 'en', undefined, db);
    expect(liveAfter?.title.en).toBe(liveBefore?.title.en);
  });

  it('leaves drafts untouched and creates no version when an attach is refused by validation', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.title = { en: 'Draft title after failed attach', ar: 'عنوان المسودة بعد إرفاق مرفوض' };
    input.content.en.intro = `${input.content.en.intro} Draft marker before failed attach.`;
    input.content.ar.intro = `${input.content.ar.intro} علامة مسودة قبل إرفاق مرفوض.`;
    await saveLessonDraft(SLUG, input, adminId, db);

    const editable = await getEditableLesson(SLUG, db);
    const enContent = clone(editable.content.en);
    enContent.intro = `${enContent.intro} Tighten the bolt to 45 Nm.`;
    await db
      .update(schema.lessonContents)
      .set({ content: enContent as unknown as Record<string, unknown> })
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.locale, 'en'),
          eq(schema.lessonContents.status, 'published'),
        ),
      );

    const beforeVersions = await listLessonVersions(SLUG, db);
    const beforeLatestVersion = beforeVersions[0]?.version;
    const item = await missingItemFor(db);
    const uploadId = await insertImageUpload(db, adminId);

    const error = await captureError(() =>
      attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db),
    );
    expect(error.code).toBe('bad_request');
    expect(fieldsOf(error).some((field) => field.code === 'claim')).toBe(true);

    const after = await getEditableLesson(SLUG, db);
    expect(after.title).toEqual(input.title);
    expect(after.drafts.en?.content.intro).toContain('Draft marker before failed attach.');
    expect(after.drafts.ar?.content.intro).toContain('علامة مسودة قبل إرفاق مرفوض.');
    const afterVersions = await listLessonVersions(SLUG, db);
    expect(afterVersions).toHaveLength(beforeVersions.length);
    expect(afterVersions[0]?.version).toBe(beforeLatestVersion);
  });

  it('rejects an empty-string picture uploadId at the expected field path', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const enLocation = findStepPicture(input.content.en);
    enLocation.entry.picture.uploadId = '';
    enLocation.entry.picture.credit = 'photo';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path ===
          `en.blocks[${enLocation.blockIndex}].pictures[${enLocation.pictureIndex}].picture.uploadId`,
      ),
    ).toBe(true);
  });

  it('rejects a non-string picture uploadId at the expected field path', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const enLocation = findStepPicture(input.content.en);
    enLocation.entry.picture.uploadId = 12345 as unknown as string;
    enLocation.entry.picture.credit = 'photo';

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path ===
          `en.blocks[${enLocation.blockIndex}].pictures[${enLocation.pictureIndex}].picture.uploadId`,
      ),
    ).toBe(true);
  });

  it('rejects an unknown picture credit value at the expected field path', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const enLocation = findStepPicture(input.content.en);
    enLocation.entry.picture.credit = 'sketch' as unknown as PictureCredit;

    const error = await captureError(() => publishLesson(SLUG, input, adminId, db));
    expect(
      issuesOf(error).some(
        (issue) =>
          issue.path ===
          `en.blocks[${enLocation.blockIndex}].pictures[${enLocation.pictureIndex}].picture.credit`,
      ),
    ).toBe(true);
  });
});
