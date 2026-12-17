import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';

export async function seedUser(
  db: Db,
  locale: 'en' | 'ar' = 'en',
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Record User ${userId.slice(0, 6)}`,
    email: `record-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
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
    kind?: schema.ProjectKind;
    categorySlug?: string | null;
  },
): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: input.goal,
      title: input.title ?? null,
      kind: input.kind ?? 'repair',
      categorySlug: input.categorySlug ?? 'appliances',
    },
    { db },
  );
  return project.id;
}

export function loadGuideFixture(name = 'appliances.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

export async function addGuide(
  db: Db,
  projectId: string,
  input: {
    content?: GuideContent;
    fixture?: string;
    locale?: 'en' | 'ar';
    riskLevel?: schema.RiskLevel;
  } = {},
) {
  const content = input.content ?? loadGuideFixture(input.fixture);
  return saveGuideVersion(projectId, content, 'test', {
    db,
    locale: input.locale ?? 'en',
    riskLevel: input.riskLevel ?? 'low',
    checks: {},
  });
}

export async function seedConfirmedProduct(
  db: Db,
  userId: string,
  projectId: string,
  input: {
    itemType?: string;
    manufacturer?: string;
    model?: string;
    engineCode?: string;
    component?: string;
    serial?: string;
  } = {},
): Promise<{ identificationId: string; databaseId: string }> {
  const identificationId = crypto.randomUUID();
  const now = new Date();
  const attributes: Array<Record<string, unknown>> = [
    {
      key: 'manufacturer',
      label: 'Manufacturer',
      value: input.manufacturer ?? 'Bosch',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    },
    {
      key: 'model',
      label: 'Model',
      value: input.model ?? 'WAU28',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    },
  ];
  if (input.engineCode) {
    attributes.push({
      key: 'engineCode',
      label: 'Engine code',
      value: input.engineCode,
      confidence: 90,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  if (input.component) {
    attributes.push({
      key: 'component',
      label: 'Component',
      value: input.component,
      confidence: 90,
      basis: 'seen_in_photo',
      evidence: 'Photo',
    });
  }
  if (input.serial) {
    attributes.push({
      key: 'serial',
      label: 'Serial number',
      value: input.serial,
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  const itemType = input.itemType ?? 'Washing machine';
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType,
      attributes,
      candidates: [
        {
          name: itemType,
          confidence: 95,
          reasons: [],
          against: [],
        },
      ],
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
    .set({ confirmedIdentificationId: identificationId, status: 'ready', updatedAt: now })
    .where(eq(schema.projects.id, projectId));

  const databaseId = crypto.randomUUID();
  await db.insert(schema.documents).values({
    id: databaseId,
    ownerId: userId,
    title: 'Washer service manual',
    publisher: 'Bosch',
    sourceType: 'manufacturer',
    status: 'ready',
    pages: 10,
    models: [input.model ?? 'WAU28'],
    mime: 'application/pdf',
  });
  await db.insert(schema.projectDocuments).values({
    id: crypto.randomUUID(),
    projectId,
    documentId: databaseId,
  });
  return { identificationId, databaseId };
}
