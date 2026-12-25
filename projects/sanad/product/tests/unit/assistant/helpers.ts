import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { readJobText } from '@/modules/safety/job-text';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { toSearchVector } from '@/db/text';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { saveGuideVersion } from '@/modules/guides/service';
import { createProject } from '@/modules/projects/service';
import type { Ai, AiPart } from '@/server/ai';
import type { Storage } from '@/server/storage';

export class MemoryStorage implements Storage {
  readonly files = new Map<string, Buffer>();

  async put(key: string, data: Buffer, _mime: string): Promise<void> {
    void _mime;
    this.files.set(key, Buffer.from(data));
  }

  async get(key: string): Promise<Buffer> {
    const value = this.files.get(key);
    if (!value) {
      throw new Error('missing file');
    }
    return Buffer.from(value);
  }

  async delete(key: string): Promise<void> {
    this.files.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return this.files.has(key);
  }
}

export type RecordedAiCall = {
  purpose: string;
  projectId?: string;
  userId: string | null;
  system: string;
  parts: AiPart[];
};

export type AiHandlerInput = {
  purpose: string;
  system: string;
  parts: AiPart[];
  schema: z.ZodType<unknown>;
};

export function makeAi(
  handler: (input: AiHandlerInput) => unknown | Promise<unknown>,
): { ai: Ai; calls: RecordedAiCall[] } {
  const calls: RecordedAiCall[] = [];
  const ai: Ai = {
    generate: async (ctx, options) => {
      calls.push({
        purpose: ctx.purpose,
        userId: ctx.userId,
        ...(ctx.projectId ? { projectId: ctx.projectId } : {}),
        system: options.system,
        parts: options.parts,
      });
      const value = await handler({
        purpose: ctx.purpose,
        system: options.system,
        parts: options.parts,
        schema: options.schema as z.ZodType<unknown>,
      });
      return options.schema.parse(value) as never;
    },
    search: async () => ({
      text: '',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    }),
    embed: async (_ctx, texts) =>
      texts.map(() => new Array<number>(768).fill(0)),
    image: async () => ({ data: Buffer.from('image'), mime: 'image/png' }),
    transcribe: async () => ({ text: '', language: 'en' }),
    speak: async () => ({ data: Buffer.from(''), mime: 'audio/wav' }),
  };
  return { ai, calls };
}

export async function seedUser(
  db: Db,
  locale: 'en' | 'ar' = 'en',
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Assistant User ${userId.slice(0, 6)}`,
    email: `assistant-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    role: 'user',
    country: 'JO',
    city: 'Amman',
    locale,
    units: 'metric',
    experience: 'beginner',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return userId;
}

export async function seedProject(
  db: Db,
  userId: string,
  overrides: {
    goal?: string;
    title?: string;
    categorySlug?: string;
  } = {},
): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal:
        overrides.goal ??
        'Replace the leaking kitchen tap cartridge under the sink safely.',
      title: overrides.title ?? 'Lifecycle tap repair',
      kind: 'build',
      categorySlug: overrides.categorySlug ?? 'plumbing',
    },
    { db },
  );
  return project.id;
}

export function loadGuideFixture(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

export async function seedGuide(
  db: Db,
  projectId: string,
  options: {
    content?: GuideContent;
    locale?: 'en' | 'ar';
    riskLevel?: 'low' | 'caution' | 'high' | 'professional_only';
  } = {},
): Promise<{ id: string; content: GuideContent }> {
  const content =
    options.content ??
    loadGuideFixture(options.locale === 'ar' ? 'plumbing.ar.json' : 'plumbing.en.json');
  const saved = await saveGuideVersion(projectId, content, 'test', {
    db,
    locale: options.locale ?? 'en',
    riskLevel: options.riskLevel ?? 'low',
    checks: {},
  });
  return { id: saved.id, content };
}

export async function seedConfirmedProduct(
  db: Db,
  userId: string,
  projectId: string,
  input: {
    itemType?: string;
    manufacturer?: string;
    model?: string;
    component?: string;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  const itemType = input.itemType ?? 'Kitchen tap';
  const attributes = [
    {
      key: 'manufacturer',
      label: 'Manufacturer',
      value: input.manufacturer ?? 'AquaFix',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label on the tap body',
    },
    {
      key: 'model',
      label: 'Model',
      value: input.model ?? 'AF-200',
      confidence: 92,
      basis: 'read_from_label',
      evidence: 'Label on the tap body',
    },
    ...(input.component
      ? [
          {
            key: 'component',
            label: 'Component',
            value: input.component,
            confidence: 90,
            basis: 'seen_in_photo',
            evidence: 'Seen under the sink',
          },
        ]
      : []),
  ];
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType,
      attributes,
      candidates: [
        { name: itemType, confidence: 92, reasons: [], against: [] },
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
    .set({ confirmedIdentificationId: id, status: 'ready', updatedAt: now })
    .where(eq(schema.projects.id, projectId));
  return id;
}

export async function seedHighRisk(
  db: Db,
  projectId: string,
  options: {
    level?: 'high' | 'professional_only';
    requirements?: Array<{ itemKey: string; en: string; ar: string }>;
    professional?: { en: string; ar: string };
    checked?: boolean;
    createChecklist?: boolean;
  } = {},
): Promise<void> {
  const level = options.level ?? 'high';
  const requirements = (
    options.requirements ?? [
      {
        itemKey: 'safety:elec:0',
        en: 'Test that it is dead with a tester.',
        ar: 'اختبر أن التيار مقطوع بمفك الاختبار.',
      },
      {
        itemKey: 'safety:elec:1',
        en: 'Check that the stand carries the weight.',
        ar: 'تأكد أن الحامل يتحمل الوزن.',
      },
    ]
  ).map((item) => ({
    itemKey: item.itemKey,
    ruleId: 'electric_shock_water',
    text: { en: item.en, ar: item.ar },
  }));
  const professional = options.professional ?? {
    en: 'A licensed electrician',
    ar: 'كهربائي مرخّص',
  };
  const now = new Date();
  await db.insert(schema.projectEvents).values({
    id: crypto.randomUUID(),
    projectId,
    type: 'risk_assessed',
    data: {
      kind: 'risk_assessment',
      version: 1,
      projectId,
      level,
      ruleLevel: level,
      aiLevel: null,
      aiAvailable: true,
      reasons: [],
      hazards: [],
      requirements,
      checklist: requirements,
      missingInformation: [],
      ruleIds: level === 'professional_only' ? ['gas_systems'] : ['electric_shock_water'],
      matchedRuleIds: level === 'professional_only' ? ['gas_systems'] : ['electric_shock_water'],
      professional,
      assessedAt: now.toISOString(),
      // Judged on the project as it is now, so the app does not judge it again.
      basis: (await readJobText(db, projectId))?.basis,
    },
    createdAt: now,
  });
  if (options.createChecklist !== false) {
    for (const requirement of requirements) {
      await db.insert(schema.checklistItems).values({
        id: crypto.randomUUID(),
        projectId,
        guideId: null,
        kind: 'safety',
        itemKey: requirement.itemKey,
        checked: options.checked === true,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
}

export async function seedUpload(
  db: Db,
  storage: MemoryStorage,
  userId: string,
  options: {
    kind?: 'image' | 'document';
    projectId?: string;
    stepKey?: string | null;
    name?: string;
    bytes?: Buffer;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const kind = options.kind ?? 'image';
  const storageKey = `${userId}/${id}/file`;
  const bytes = options.bytes ?? Buffer.from('fake-image-bytes');
  await storage.put(storageKey, bytes, kind === 'image' ? 'image/jpeg' : 'application/pdf');
  const now = new Date();
  await db.insert(schema.uploads).values({
    id,
    userId,
    kind,
    mime: kind === 'image' ? 'image/jpeg' : 'application/pdf',
    size: bytes.byteLength,
    storageKey,
    originalName: options.name ?? `${id}.jpg`,
    width: kind === 'image' ? 320 : null,
    height: kind === 'image' ? 240 : null,
    sha256: 'abc123',
    createdAt: now,
    updatedAt: now,
  });
  if (options.projectId) {
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId: options.projectId,
      uploadId: id,
      stepKey: options.stepKey ?? null,
      createdAt: now,
    });
  }
  return id;
}

export async function seedFact(
  db: Db,
  projectId: string,
  input: {
    name?: string;
    value?: string;
    unit?: string;
    quote?: string;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.facts).values({
    id,
    projectId,
    documentId: null,
    page: null,
    name: input.name ?? 'Retaining nut torque',
    value: input.value ?? '25',
    unit: input.unit ?? 'Nm',
    quote: input.quote ?? 'Tighten the retaining nut to 25 Nm.',
    trust: 'manufacturer',
    verified: true,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function seedPassageDocument(
  db: Db,
  userId: string,
  projectId: string,
  text: string,
): Promise<string> {
  const documentId = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title: 'Tap service manual',
    publisher: 'AquaFix',
    sourceType: 'manufacturer',
    status: 'ready',
    pages: 1,
    models: [],
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.projectDocuments).values({
    id: crypto.randomUUID(),
    projectId,
    documentId,
    createdAt: now,
  });
  await db.insert(schema.documentPages).values({
    id: crypto.randomUUID(),
    documentId,
    page: 1,
    text,
    createdAt: now,
  });
  await db.insert(schema.documentChunks).values({
    id: crypto.randomUUID(),
    documentId,
    pageFrom: 1,
    pageTo: 1,
    section: 'Service',
    text,
    search: toSearchVector(text),
    createdAt: now,
  });
  return documentId;
}
