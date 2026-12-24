import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { count, eq } from 'drizzle-orm';
import sharp from 'sharp';
import { closeDb, getDb, type Db } from '../src/db/client';
import { toSearchVector } from '../src/db/text';
import {
  communityProfiles,
  documentChunks,
  documents,
  guides,
  posts,
  projectRecords,
  projects,
  projectUploads,
  uploads,
  user,
  userProfiles,
} from '../src/db/schema';

export const PERFORMANCE_DATA_DEFAULTS = {
  projects: 300, passages: 5000, posts: 200, photos: 300,
} as const;

export type PerformanceDataOptions = {
  userId?: string; projects?: number; passages?: number; posts?: number;
  photos?: number; documents?: number; now?: Date; email?: string;
};

export type PerformanceDataResult = {
  userId: string; projectId: string; projectIds: string[]; documentIds: string[];
  guideIds: string[]; recordIds: string[]; uploadIds: string[]; postIds: string[];
  passages: number; projects: number; posts: number;
};

function batch<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function guideContent(index: number): Record<string, unknown> {
  return {
    overview: {
      goal: `Performance guide ${index}`,
      finalResult: 'Checked and working',
      howItWorks: 'A short synthetic guide used to measure list and workspace queries.',
      difficulty: 2, timeMinutes: [10, 20], experience: 'beginner', limitations: [],
    },
    preparation: {
      workspace: ['Clear working space'], inspect: ['Check the part'],
      isolate: ['Stop the power or water supply'], precautions: ['Wear eye protection'],
      checkBefore: ['Read the label'], unsuitableIf: [],
    },
    tools: [{
      key: 'screwdriver', name: 'Screwdriver', group: 'essential',
      purpose: 'Turn the screw', why: 'Fits the cover', alternatives: [],
      buyingTips: 'Choose an insulated handle',
    }],
    materials: [],
    steps: [{
      key: 'step_1', title: 'Inspect the part', goal: 'Find the fault',
      toolKeys: ['screwdriver'], materialKeys: [],
      instructions: ['Look at the part and note its condition.'],
      observe: 'Any cracks?', doneWhen: 'Condition noted', mistakes: [],
      problems: [], warnings: [], photoCheck: 'A clear picture of the part',
      visualHint: 'The part on the workbench', factIds: [],
    }],
    troubleshooting: [],
    finalCheck: {
      checklist: [{ key: 'checked', text: 'Everything is back in place' }],
      tests: ['Run it once'], expected: ['No unusual noise'],
      wrongSigns: ['Smoke or sparking'], maintenance: [],
    },
    emergency: { stopSigns: ['Smoke or burning smell'], actions: ['Stop and move away'] },
    sources: [],
  };
}

function recordSummary(index: number, projectId: string): Record<string, unknown> {
  return {
    title: `Performance repair ${index}`, goal: `Complete synthetic repair ${index}`,
    categorySlug: 'appliances', manufacturer: 'Test Manufacturer',
    model: `PERF-${String(index).padStart(3, '0')}`, itemType: 'Appliance',
    symptoms: ['Runs with an unusual noise'], solution: 'Tightened the loose cover',
    outcome: 'solved', outcomeLabel: 'Solved', projectId,
    date: new Date(2026, 0, 1).toISOString(), minutes: 15, rating: 5,
    photos: [], tools: [], parts: [], steps: [], problems: [], notes: null,
    editedFields: [], hidden: false,
  };
}

export async function seedPerformanceData(
  db: Db,
  options: PerformanceDataOptions = {},
): Promise<PerformanceDataResult> {
  const now = options.now ?? new Date();
  const projectCount = options.projects ?? PERFORMANCE_DATA_DEFAULTS.projects;
  const passageCount = options.passages ?? PERFORMANCE_DATA_DEFAULTS.passages;
  const postCount = options.posts ?? PERFORMANCE_DATA_DEFAULTS.posts;
  const photoCount = options.photos ?? PERFORMANCE_DATA_DEFAULTS.photos;
  let userId = options.userId;

  if (!userId) {
    userId = crypto.randomUUID();
    await db.insert(user).values({
      id: userId, name: 'Performance Tester',
      email: options.email ?? `performance-${userId.slice(0, 8)}@example.invalid`,
      emailVerified: true, createdAt: now, updatedAt: now,
    }).onConflictDoNothing();
    await db.insert(userProfiles).values({
      userId, role: 'user', country: 'JO', city: 'Amman', locale: 'en',
      units: 'metric', currency: 'JOD', experience: 'intermediate',
      interests: ['appliances', 'plumbing'], adultConfirmedAt: now,
      onboardedAt: now, planId: 'free', createdAt: now, updatedAt: now,
    }).onConflictDoNothing();
  }

  const handle = `perf${crypto.createHash('sha256').update(userId).digest('hex').slice(0, 10)}`;
  await db.insert(communityProfiles).values({
    userId, handle, displayName: 'Performance Tester',
    bio: 'Synthetic account used for speed testing.', visibility: 'everyone',
    rulesAcceptedAt: now, rulesVersion: 1, createdAt: now, updatedAt: now,
  }).onConflictDoNothing();

  const projectIds: string[] = [];
  const projectRows: Array<typeof projects.$inferInsert> = [];
  for (let i = 0; i < projectCount; i += 1) {
    const id = crypto.randomUUID();
    projectIds.push(id);
    projectRows.push({
      id, userId, categorySlug: i % 2 === 0 ? 'appliances' : 'plumbing',
      title: `Synthetic performance repair ${i}`,
      goal: `My test appliance number ${i} makes a rattling noise and needs a simple check.`,
      kind: 'repair', status: i % 5 === 0 ? 'active' : 'ready',
      search: toSearchVector(`Synthetic performance repair ${i} rattling noise simple check`) as unknown as string,
      createdAt: new Date(now.getTime() - i * 60_000),
      updatedAt: new Date(now.getTime() - i * 60_000),
    });
  }
  for (const rows of batch(projectRows, 100)) await db.insert(projects).values(rows).onConflictDoNothing();
  const firstProjectId = projectIds[0] ?? crypto.randomUUID();

  const photo = await sharp({
    create: { width: 64, height: 64, channels: 3, background: '#0b5563' },
  })
    .webp()
    .toBuffer();
  const photoSha256 = crypto.createHash('sha256').update(photo).digest('hex');
  const uploadIds: string[] = [];
  const uploadRows: Array<typeof uploads.$inferInsert> = [];
  for (let i = 0; i < photoCount; i += 1) {
    const id = crypto.randomUUID();
    uploadIds.push(id);
    uploadRows.push({
      id, userId, kind: 'image', mime: 'image/webp', size: photo.byteLength,
      storageKey: `${userId}/${id}/photo.webp`, thumbKey: null,
      originalName: `performance-photo-${i}.webp`, width: 64, height: 64,
      sha256: photoSha256,
      createdAt: now, updatedAt: now,
    });
  }
  for (const rows of batch(uploadRows, 100)) await db.insert(uploads).values(rows).onConflictDoNothing();
  const links: Array<typeof projectUploads.$inferInsert> = [];
  for (let i = 0; i < uploadIds.length; i += 1) {
    const projectId = projectIds[i % projectIds.length];
    if (!projectId) break;
    links.push({
      id: crypto.randomUUID(), projectId, uploadId: uploadIds[i]!,
      role: i % 3 === 0 ? 'after' : 'before', createdAt: now,
    });
  }
  for (const rows of batch(links, 100)) await db.insert(projectUploads).values(rows).onConflictDoNothing();
  try {
    const filesRoot = path.join(path.resolve(process.env.DATA_DIR ?? '.data'), 'files', userId);
    for (const uploadId of uploadIds) {
      const dir = path.join(filesRoot, uploadId);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'photo.webp'), photo);
    }
  } catch (error) {
    console.warn('Performance photo files were not written:', error instanceof Error ? error.name : 'unknown');
  }

  const guideIds: string[] = [];
  const guideRows: Array<typeof guides.$inferInsert> = [];
  for (let i = 0; i < projectIds.length; i += 1) {
    const id = crypto.randomUUID();
    guideIds.push(id);
    guideRows.push({
      id, projectId: projectIds[i]!, version: 1, locale: 'en',
      content: guideContent(i), riskLevel: 'low', status: 'ready',
      trust: 'general_ai', checks: {}, createdAt: now, updatedAt: now,
    });
  }
  for (const rows of batch(guideRows, 100)) await db.insert(guides).values(rows).onConflictDoNothing();

  const recordIds: string[] = [];
  const recordRows: Array<typeof projectRecords.$inferInsert> = [];
  for (let i = 0; i < projectIds.length; i += 1) {
    const id = crypto.randomUUID();
    recordIds.push(id);
    recordRows.push({
      id, projectId: projectIds[i]!, userId, summary: recordSummary(i, projectIds[i]!),
      hidden: false, embedding: null,
      search: toSearchVector(`Performance repair ${i} rattling noise simple check`) as unknown as string,
      createdAt: now, updatedAt: now,
    });
  }
  for (const rows of batch(recordRows, 100)) await db.insert(projectRecords).values(rows).onConflictDoNothing();

  const documentCount = options.documents ?? Math.max(1, Math.ceil(passageCount / 50));
  const documentIds: string[] = [];
  const documentRows: Array<typeof documents.$inferInsert> = [];
  for (let i = 0; i < documentCount; i += 1) {
    const id = crypto.randomUUID();
    documentIds.push(id);
    documentRows.push({
      id, ownerId: userId, title: `Performance manual ${i}`, publisher: 'Test Publisher',
      sourceType: 'manufacturer', models: ['PERF-001'], language: 'en',
      pages: Math.max(1, Math.ceil(passageCount / documentCount)), status: 'ready',
      createdAt: now, updatedAt: now,
    });
  }
  for (const rows of batch(documentRows, 100)) await db.insert(documents).values(rows).onConflictDoNothing();

  const chunkRows: Array<typeof documentChunks.$inferInsert> = [];
  for (let i = 0; i < passageCount; i += 1) {
    const text = i % 40 === 0
      ? `Synthetic performance passage ${i}: check the drain filter and cover screw before running the appliance again.`
      : `Synthetic performance passage ${i}: general maintenance notes for filters, hoses and covers.`;
    chunkRows.push({
      id: crypto.randomUUID(), documentId: documentIds[i % documentIds.length]!,
      pageFrom: (i % 50) + 1, pageTo: (i % 50) + 1,
      section: i % 5 === 0 ? 'Maintenance' : null, text,
      search: toSearchVector(text) as unknown as string, embedding: null, createdAt: now,
    });
  }
  for (const rows of batch(chunkRows, 500)) await db.insert(documentChunks).values(rows).onConflictDoNothing();

  const postIds: string[] = [];
  const postRows: Array<typeof posts.$inferInsert> = [];
  for (let i = 0; i < postCount; i += 1) {
    const id = crypto.randomUUID();
    postIds.push(id);
    postRows.push({
      id, userId, kind: 'tip', title: `Performance tip ${i}: check the filter first`,
      body: `I always check the filter before calling anyone. Performance tip number ${i}.`,
      categorySlug: i % 2 === 0 ? 'appliances' : 'plumbing', locale: 'en',
      audience: 'everyone', media: [], share: {}, status: 'published',
      trust: 'community', publishedAt: new Date(now.getTime() - i * 60_000),
      version: 1, createdAt: now, updatedAt: now,
    });
  }
  for (const rows of batch(postRows, 100)) await db.insert(posts).values(rows).onConflictDoNothing();

  const resultProjects = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.userId, userId));
  return {
    userId, projectId: firstProjectId, projectIds: resultProjects.map((row) => row.id),
    documentIds, guideIds, recordIds, uploadIds, postIds,
    passages: chunkRows.length, projects: resultProjects.length, posts: postIds.length,
  };
}

export async function runPerformanceDataScript(): Promise<void> {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
  const db = await getDb();
  try {
    // The made-up posts are public and nothing here removes them again.
    const [existing] = await db.select({ value: count() }).from(user);
    if ((existing?.value ?? 0) > 0) {
      throw new Error(
        'This data folder already has accounts. Set DATA_DIR to a new, empty folder first.',
      );
    }
    const email = 'performance@example.invalid';
    const result = await seedPerformanceData(db, { email });
    console.log(`Created ${result.projects} projects, ${result.passages} passages and ${result.posts} posts for ${email}.`);
    console.log(`Project to measure: /en/projects/${result.projectId}`);
    console.log(`To sign in, set a password first: npx tsx scripts/reset-password.ts ${email}`);
  } finally {
    await closeDb();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runPerformanceDataScript().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Performance data script failed: ${message}`);
    process.exitCode = 1;
  });
}

export default seedPerformanceData;
