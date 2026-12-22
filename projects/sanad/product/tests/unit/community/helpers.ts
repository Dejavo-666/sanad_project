import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { createUpload } from '@/modules/uploads/service';
import type { Storage } from '@/server/storage';
import { LocalStorage } from '@/server/storage';
import { createSmallJpeg } from '../../fixtures/uploads';

export type SeededUser = {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'reviewer' | 'admin';
};

export async function seedUser(
  db: Db,
  options: {
    email: string;
    name: string;
    role?: 'user' | 'reviewer' | 'admin';
    locale?: 'en' | 'ar';
    city?: string | null;
  },
): Promise<SeededUser> {
  const id = crypto.randomUUID();
  const now = new Date();
  const role = options.role ?? 'user';
  await db.insert(schema.user).values({
    id,
    name: options.name,
    email: options.email,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    country: 'JO',
    city: options.city ?? 'Zarqa',
    locale: options.locale ?? 'en',
    units: 'metric',
    currency: 'JOD',
    experience: 'beginner',
    interests: [],
    adultConfirmedAt: now,
    onboardedAt: now,
    planId: 'free',
    createdAt: now,
    updatedAt: now,
  });
  return { id, email: options.email, name: options.name, role };
}

export async function seedProfile(
  db: Db,
  userId: string,
  options: {
    handle: string;
    displayName?: string;
    bio?: string | null;
    visibility?: 'everyone' | 'followers' | 'nobody';
  },
): Promise<void> {
  const now = new Date();
  await db.insert(schema.communityProfiles).values({
    userId,
    handle: options.handle,
    displayName: options.displayName ?? options.handle,
    bio: options.bio ?? null,
    visibility: options.visibility ?? 'everyone',
    seenAt: null,
    rulesAcceptedAt: now,
    rulesVersion: 1,
    createdAt: now,
    updatedAt: now,
  });
}

export async function makeTempStorage(): Promise<{
  storage: Storage;
  dir: string;
  cleanup: () => Promise<void>;
}> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-community-test-'));
  return {
    storage: new LocalStorage(dir),
    dir,
    cleanup: async () => {
      await fs.rm(dir, { recursive: true, force: true });
    },
  };
}

export async function createTestImageUpload(
  db: Db,
  storage: Storage,
  userId: string,
  name = 'photo.jpg',
): Promise<string> {
  const upload = await createUpload(
    {
      userId,
      data: await createSmallJpeg(80, 60),
      originalName: name,
    },
    { db, storage },
  );
  return upload.id;
}

export type SeededShareProject = {
  projectId: string;
  documentId: string;
  factId: string;
  identificationId: string;
  beforeUploadId: string;
  afterUploadId: string;
  duringUploadId: string;
};

export async function seedShareProject(
  db: Db,
  storage: Storage,
  userId: string,
  overrides: {
    title?: string;
    goal?: string;
    notes?: string;
    sentence?: string;
    record?: boolean;
    identification?: boolean;
  } = {},
): Promise<SeededShareProject> {
  const now = new Date();
  const projectId = crypto.randomUUID();
  const title = overrides.title ?? 'Replaced the leaking kitchen mixer cartridge';
  const goal =
    overrides.goal ??
    'The hot side drips even when closed; I want to change the cartridge myself.';
  const documentId = crypto.randomUUID();
  const identificationId = crypto.randomUUID();
  const beforeUploadId = await createTestImageUpload(db, storage, userId, 'before.jpg');
  const afterUploadId = await createTestImageUpload(db, storage, userId, 'after.jpg');
  const duringUploadId = await createTestImageUpload(db, storage, userId, 'during.jpg');

  await db.insert(schema.projects).values({
    id: projectId,
    userId,
    categorySlug: 'plumbing',
    title,
    goal,
    kind: 'repair',
    status: 'completed',
    outcome: 'solved',
    confirmedIdentificationId: null,
    completedAt: now,
    createdAt: now,
    updatedAt: now,
  });

  if (overrides.identification !== false) {
    await db.insert(schema.identifications).values({
      id: identificationId,
      projectId,
      version: 1,
      status: 'confirmed',
      result: {
        itemType: 'Kitchen mixer tap',
        attributes: [
          {
            key: 'manufacturer',
            label: 'Maker',
            value: 'Grohe',
            confidence: 95,
            basis: 'read_from_label',
            evidence: 'label',
          },
          {
            key: 'model',
            label: 'Model',
            value: 'Eurosmart 32882000',
            confidence: 95,
            basis: 'read_from_label',
            evidence: 'label',
          },
          {
            key: 'serial',
            label: 'Serial',
            value: 'SN-4471-XK',
            confidence: 95,
            basis: 'read_from_label',
            evidence: 'label',
          },
          {
            key: 'engineCode',
            label: 'Engine code',
            value: 'ENG-991',
            confidence: 80,
            basis: 'seen_in_photo',
            evidence: 'label',
          },
        ],
        candidates: [],
        possibleFaults: [],
        needed: [],
        enoughToProceed: true,
        reasonIfNot: null,
        safetyNow: null,
      } as unknown as Record<string, unknown>,
      confirmedByUserAt: now,
      createdAt: now,
      updatedAt: now,
    });
    await db
      .update(schema.projects)
      .set({ confirmedIdentificationId: identificationId })
      .where(eq(schema.projects.id, projectId));
  }

  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title: 'Grohe Eurosmart mixer manual',
    publisher: 'Grohe',
    sourceType: 'manufacturer',
    pages: 24,
    status: 'ready',
    createdAt: now,
    updatedAt: now,
  });

  const factId = crypto.randomUUID();
  await db.insert(schema.facts).values({
    id: factId,
    projectId,
    documentId,
    page: 7,
    name: 'Cartridge tightening torque',
    value: '25',
    unit: 'N·m',
    quote: 'Tighten to 25 N·m (see torque table)',
    trust: 'manufacturer',
    verified: true,
    createdAt: now,
    updatedAt: now,
  });

  if (overrides.record !== false) {
    const summary = {
      version: 1,
      title,
      goal,
      kind: 'repair',
      category: 'Plumbing',
      categorySlug: 'plumbing',
      itemType: 'Kitchen mixer tap',
      manufacturer: 'Grohe',
      model: 'Eurosmart 32882000',
      engineCode: 'ENG-991',
      vin: 'JTDBR32E720123456',
      city: 'Zarqa',
      components: ['SN-4471-XK', 'Cartridge'],
      symptoms: ['Hot side drips'],
      sentences: [
        overrides.sentence ?? 'The mixer cartridge was worn and the spare key is under the mat.',
      ],
      cause: 'Worn ceramic cartridge',
      solution: 'Replaced the cartridge and cleaned the seat',
      problems: ['Hot side dripped even when closed'],
      partsUsed: ['Cartridge 35 mm'],
      toolsUsed: ['Hex key 2.5 mm'],
      parts: [
        {
          key: 'cartridge',
          name: 'Cartridge 35 mm',
          quantity: '1',
          unit: 'piece',
          spec: '35 mm ceramic',
        },
      ],
      tools: [
        { key: 'hex', name: 'Hex key', size: '2.5 mm' },
      ],
      stepsDone: [
        {
          stepKey: 'step-1',
          title: 'Isolate the hot and cold supply',
          note: 'Closed both valves under the sink',
          completedAt: now.toISOString(),
        },
      ],
      outcome: 'solved',
      rating: 5,
      notes: overrides.notes ?? 'Cartridge seated fully; no leaks after ten minutes.',
      dates: {
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        completedAt: now.toISOString(),
      },
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      completedAt: now.toISOString(),
      finalCheck: {
        checklist: [],
        tests: [],
        wrongSigns: [],
        wrongSignsChecked: null,
        maintenance: [],
        failedTests: [],
        allAnswered: true,
      },
      professionalInspection: {
        text: null,
        status: 'not_yet',
        doneBy: null,
        date: null,
      },
      maintenanceReminders: [],
      photoRoles: {
        [beforeUploadId]: 'before',
        [afterUploadId]: 'after',
        [duringUploadId]: 'during',
      },
      photos: {
        before: [beforeUploadId],
        during: [duringUploadId],
        after: [afterUploadId],
      },
      sources: {
        yourRecords: [title],
        verifiedCommunity: [],
        generalKnowledge: [],
        manufacturerDocuments: [],
      },
    };
    await db.insert(schema.projectRecords).values({
      id: crypto.randomUUID(),
      projectId,
      userId,
      summary: summary as unknown as Record<string, unknown>,
      hidden: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  await db.insert(schema.projectUploads).values([
    {
      id: crypto.randomUUID(),
      projectId,
      uploadId: beforeUploadId,
      role: 'before',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      projectId,
      uploadId: afterUploadId,
      role: 'after',
      createdAt: new Date(now.getTime() + 1000),
    },
    {
      id: crypto.randomUUID(),
      projectId,
      uploadId: duringUploadId,
      role: 'during',
      createdAt: new Date(now.getTime() + 2000),
    },
  ]);

  return {
    projectId,
    documentId,
    factId,
    identificationId,
    beforeUploadId,
    afterUploadId,
    duringUploadId,
  };
}

export async function publishAsAdmin(
  db: Db,
  postId: string,
): Promise<void> {
  await db
    .update(schema.posts)
    .set({ status: 'published', publishedAt: new Date() })
    .where(eq(schema.posts.id, postId));
}

export async function seedPublishedPost(
  db: Db,
  options: {
    userId: string;
    title: string;
    body?: string;
    kind?: 'project' | 'video' | 'tip' | 'progress';
    audience?: 'everyone' | 'followers';
    status?: 'pending' | 'published' | 'rejected' | 'removed';
    share?: Record<string, unknown>;
    videoDescription?: string | null;
    categorySlug?: string | null;
    parentPostId?: string | null;
    createdAt?: Date;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  const now = options.createdAt ?? new Date();
  await db.insert(schema.posts).values({
    id,
    userId: options.userId,
    kind: options.kind ?? 'tip',
    title: options.title,
    body: options.body ?? options.title,
    categorySlug: options.categorySlug ?? 'plumbing',
    locale: 'en',
    audience: options.audience ?? 'everyone',
    media: [],
    share: options.share ?? { title: options.title, outcome: 'running' },
    videoDescription: options.videoDescription ?? null,
    parentPostId: options.parentPostId ?? null,
    status: options.status ?? 'published',
    trust: 'community',
    publishedAt:
      (options.status ?? 'published') === 'published' ? now : null,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}
