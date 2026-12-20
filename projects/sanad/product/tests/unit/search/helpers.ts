import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { toSearchVector } from '@/db/text';
import { createProject } from '@/modules/projects/service';

export async function seedUser(
  db: Db,
  locale: 'en' | 'ar' = 'en',
  country = 'JO',
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Search User ${userId.slice(0, 6)}`,
    email: `search-${userId.slice(0, 10)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    country,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

export async function seedProject(
  db: Db,
  userId: string,
  input: {
    goal: string;
    title?: string;
    categorySlug?: string | null;
    kind?: schema.ProjectKind;
  },
): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: input.goal,
      title: input.title ?? null,
      kind: input.kind ?? 'repair',
      categorySlug:
        input.categorySlug === undefined ? 'appliances' : input.categorySlug,
    },
    { db },
  );
  return project.id;
}

export async function confirmProduct(
  db: Db,
  userId: string,
  projectId: string,
  input: {
    itemType?: string;
    manufacturer?: string | null;
    model?: string | null;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  const attributes: Array<Record<string, unknown>> = [];
  if (input.manufacturer !== null) {
    attributes.push({
      key: 'manufacturer',
      label: 'Manufacturer',
      value: input.manufacturer ?? 'Bosch',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  if (input.model !== null) {
    attributes.push({
      key: 'model',
      label: 'Model',
      value: input.model ?? 'WAN28281GB',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  const itemType = input.itemType ?? 'Washing machine';
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType,
      attributes,
      candidates: [{ name: itemType, confidence: 95, reasons: [], against: [] }],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
      confirmedWithDoubt: false,
      selectedCandidate: itemType,
    },
    createdAt: now,
    updatedAt: now,
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: id, status: 'ready', updatedAt: now })
    .where(eq(schema.projects.id, projectId));
  void userId;
  return id;
}

export async function seedDocument(
  db: Db,
  userId: string,
  input: {
    title: string;
    sourceType?: schema.DocumentSourceType;
    publisher?: string | null;
    models?: string[];
    chunks: Array<{
      text: string;
      pageFrom?: number;
      pageTo?: number;
      section?: string | null;
      embedding?: number[] | null;
    }>;
    status?: schema.DocumentStatus;
  },
): Promise<{ documentId: string; chunkIds: string[] }> {
  const documentId = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title: input.title,
    publisher: input.publisher ?? null,
    sourceType: input.sourceType ?? 'manufacturer',
    status: input.status ?? 'ready',
    models: input.models ?? [],
    pages: Math.max(
      1,
      ...input.chunks.map((chunk) => chunk.pageTo ?? chunk.pageFrom ?? 1),
    ),
    createdAt: now,
    updatedAt: now,
  });
  const chunkIds: string[] = [];
  if (input.chunks.length > 0) {
    const rows = input.chunks.map((chunk, index) => {
      const id = crypto.randomUUID();
      chunkIds.push(id);
      const page = chunk.pageFrom ?? index + 1;
      return {
        id,
        documentId,
        pageFrom: page,
        pageTo: chunk.pageTo ?? page,
        section: chunk.section ?? null,
        text: chunk.text,
        search: toSearchVector(chunk.text),
        embedding: chunk.embedding ?? null,
        createdAt: now,
      };
    });
    await db.insert(schema.documentChunks).values(rows);
  }
  return { documentId, chunkIds };
}

export async function seedGuide(
  db: Db,
  projectId: string,
  input: {
    locale?: 'en' | 'ar';
    version?: number;
    trust?: schema.TrustLevel;
    status?: schema.GuideStatus;
    content: Record<string, unknown>;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.guides).values({
    id,
    projectId,
    version: input.version ?? 1,
    locale: input.locale ?? 'en',
    content: input.content,
    riskLevel: 'low',
    status: input.status ?? 'ready',
    trust: input.trust ?? 'general_ai',
    checks: {},
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function seedFact(
  db: Db,
  projectId: string,
  input: {
    name: string;
    value: string;
    unit?: string;
    quote: string;
    trust?: schema.TrustLevel;
    verified?: boolean;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.facts).values({
    id,
    projectId,
    name: input.name,
    value: input.value,
    unit: input.unit ?? '',
    quote: input.quote,
    trust: input.trust ?? 'manufacturer',
    verified: input.verified ?? true,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function seedRecord(
  db: Db,
  userId: string,
  projectId: string,
  input: {
    title: string;
    manufacturer?: string | null;
    model?: string | null;
    symptoms?: string[];
    solution?: string;
    hidden?: boolean;
    embedding?: number[] | null;
    searchTextOverride?: string;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  const summary = {
    title: input.title,
    goal: null,
    categorySlug: 'appliances',
    manufacturer: input.manufacturer ?? 'Bosch',
    model: input.model ?? 'WAN28281GB',
    symptoms: input.symptoms ?? ['E18 and water stays in the drum'],
    solution: input.solution ?? 'Cleaned the drain pump filter and removed a coin.',
  };
  const searchText =
    input.searchTextOverride ??
    [
      input.title,
      summary.manufacturer,
      summary.model,
      ...summary.symptoms,
      summary.solution,
    ].join(' ');
  await db.insert(schema.projectRecords).values({
    id,
    projectId,
    userId,
    summary,
    hidden: input.hidden ?? false,
    embedding: input.embedding ?? null,
    search: toSearchVector(searchText),
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function seedFix(
  db: Db,
  userId: string,
  input: {
    productType?: string;
    manufacturer?: string | null;
    modelKey?: string | null;
    faultKey?: string;
    symptoms?: string[];
    categorySlug?: string | null;
    overview?: Record<string, unknown>;
    privateMarker?: string;
    embedding?: number[] | null;
    status?: schema.FixStatus;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  const productType = input.productType ?? 'washing machine';
  const manufacturer = input.manufacturer ?? 'Bosch';
  const faultKey = input.faultKey ?? 'Washing machine shows E18 and does not drain';
  const symptoms = input.symptoms ?? [
    'Water stands in the drum after the cycle',
    'The drain pump hums then stops',
  ];
  const searchText = [productType, manufacturer, faultKey, ...symptoms].join(' ');
  await db.insert(schema.fixLibrary).values({
    id,
    categorySlug: input.categorySlug === undefined ? 'appliances' : input.categorySlug,
    productType,
    manufacturer,
    modelKey: input.modelKey === undefined ? 'boschwan28281gb' : input.modelKey,
    faultKey,
    symptoms,
    topics: [],
    locale: 'en',
    content: {
      overview: input.overview ?? {
        goal: 'Clear the blocked drain pump filter.',
        finalResult: 'The machine drains without standing water.',
      },
      steps: [{ title: 'private', instructions: [input.privateMarker ?? 'PRIVATE_STEP_TEXT'] }],
    },
    riskLevel: 'low',
    trust: 'general_ai',
    sourceUserId: userId,
    uses: 0,
    solved: 0,
    notSolved: 0,
    status: input.status ?? 'active',
    embedding: input.embedding ?? null,
    search: toSearchVector(searchText),
    version: 1,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function seedLesson(
  db: Db,
  input: {
    slug: string;
    title: { en: string; ar: string };
    objectives?: Array<{ en: string; ar: string }>;
    content?: Record<string, unknown>;
    locale?: 'en' | 'ar';
    status?: schema.LessonContentStatus;
    trust?: schema.TrustLevel;
    version?: number;
    categorySlug?: string;
  },
): Promise<{ courseId: string; lessonId: string; contentId: string }> {
  const courseId = crypto.randomUUID();
  const lessonId = crypto.randomUUID();
  const contentId = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.courses).values({
    id: courseId,
    categorySlug: input.categorySlug ?? 'automotive',
    level: 1,
    slug: `course-${input.slug}-${courseId.slice(0, 6)}`,
    title: { en: 'Test course', ar: 'دورة اختبار' },
    summary: { en: 'Course summary', ar: 'ملخص الدورة' },
    sort: 1,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.lessons).values({
    id: lessonId,
    courseId,
    slug: input.slug,
    sort: 1,
    title: input.title,
    objectives: input.objectives ?? [],
    requires: [],
    minutes: 10,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.lessonContents).values({
    id: contentId,
    lessonId,
    locale: input.locale ?? 'en',
    version: input.version ?? 1,
    content: input.content ?? {
      minutes: 10,
      recap: '',
      objectiveBlocks: [],
      intro: 'Intro',
      blocks: [{ type: 'text', heading: 'H', body: 'Body' }],
      keyPoints: ['Inspect tyre tread depth and wear signs regularly.'],
      exercise: { title: 'Check', steps: ['Look'], doneWhen: 'Checked', safety: [] },
      quiz: [],
    },
    trust: input.trust ?? 'general_ai',
    status: input.status ?? 'published',
    source: 'file',
    createdAt: now,
    updatedAt: now,
  });
  return { courseId, lessonId, contentId };
}

export function basisVector(index: number, secondary?: number): number[] {
  const vector = new Array<number>(768).fill(0);
  vector[index] = 1;
  if (secondary !== undefined) vector[secondary] = 0.2;
  return vector;
}
