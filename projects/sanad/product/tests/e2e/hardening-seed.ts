import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { toSearchVector } from '../../src/db/text';
import { buildConfirmedProduct } from '../../src/modules/identification/normalize';
import type { IdentificationResult } from '../../src/modules/identification/types';
import {
  periodFor,
  timeZoneForCountry,
} from '../../src/modules/plans/limits';
import {
  buildManualSearchQueries,
  formatManualSearchQuery,
} from '../../src/modules/manual-search/types';
import { buildTextPdf } from '../fixtures/pdf';
import { createSmallJpeg, createWavFixture } from '../fixtures/uploads';
import {
  HARDENING_ACCOUNTS,
  HARDENING_PASSWORD,
  applyHardeningEnv,
  type HardeningSeeds,
} from './hardening-env';
import { copyPreparedData } from './prepared-data';

function readJson(relativePath: string): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8'),
  ) as Record<string, unknown>;
}

function readFirstPracticalId(): string {
  const file = readJson('content/academy/practicals.json') as {
    practicals?: Array<{ id?: string }>;
  };
  const id = file.practicals?.[0]?.id;
  if (!id) throw new Error('No practical task found in practicals.json.');
  return id;
}

function fileInfo(userId: string, id: string, name: string) {
  return {
    storageKey: `${userId}/${id}/${name}`,
    path: path.join(path.resolve(process.env.DATA_DIR ?? '.data'), 'files', userId, id, name),
  };
}

export async function seedHardeningData(
  dataDir: string,
): Promise<HardeningSeeds> {
  await copyPreparedData(dataDir);
  applyHardeningEnv(dataDir);
  const db = await getDb();
  try {
    const cryptoModule = (await import('better-auth/crypto')) as {
      hashPassword?: (password: string) => Promise<string>;
    };
    if (typeof cryptoModule.hashPassword !== 'function') {
      throw new Error('better-auth/crypto did not export hashPassword.');
    }
    const hashPassword = cryptoModule.hashPassword;
    const now = new Date();
    const accountSeeds = [
      { key: 'user', role: 'user', ...HARDENING_ACCOUNTS.user, planId: 'business', onboarded: true, country: 'JO' as string | null, interests: ['appliances', 'plumbing'] },
      { key: 'unonboarded', role: 'user', ...HARDENING_ACCOUNTS.unonboarded, planId: 'free', onboarded: false, country: null, interests: [] },
      { key: 'reviewer', role: 'reviewer', ...HARDENING_ACCOUNTS.reviewer, planId: 'business', onboarded: true, country: 'JO' as string | null, interests: ['appliances'] },
      { key: 'admin', role: 'admin', ...HARDENING_ACCOUNTS.admin, planId: 'business', onboarded: true, country: 'JO' as string | null, interests: ['appliances'] },
    ] as const;
    const ids: Record<string, string> = {};
    for (const account of accountSeeds) {
      const userId = crypto.randomUUID();
      ids[account.key] = userId;
      const passwordHash = await hashPassword(HARDENING_PASSWORD);
      await db.insert(schema.user).values({
        id: userId, name: account.name, email: account.email,
        emailVerified: true, createdAt: now, updatedAt: now,
      });
      await db.insert(schema.account).values({
        id: crypto.randomUUID(), accountId: userId, providerId: 'credential',
        userId, password: passwordHash, createdAt: now, updatedAt: now,
      });
      await db.insert(schema.userProfiles).values({
        userId, role: account.role, country: account.country,
        city: account.country ? 'Amman' : null, locale: 'en', units: 'metric',
        currency: 'JOD', experience: account.key === 'user' ? 'intermediate' : 'advanced',
        interests: [...account.interests], adultConfirmedAt: now,
        onboardedAt: account.onboarded ? now : null, planId: account.planId,
        createdAt: now, updatedAt: now,
      });
    }
    const userId = ids.user!;
    const reviewerId = ids.reviewer!;
    const adminId = ids.admin!;
    const unonboardedId = ids.unonboarded!;
    const handle = 'layla-fixes';
    await db.insert(schema.communityProfiles).values({
      userId, handle, displayName: 'Layla <script>window.__sanadXss=1</script>',
      bio: 'I fix small appliances at home and share what worked.',
      visibility: 'everyone', rulesAcceptedAt: now, rulesVersion: 1,
      createdAt: now, updatedAt: now,
    });
    // Tomorrow too: a run may pass midnight in Jordan between here and the test.
    for (const day of [now, new Date(now.getTime() + 24 * 60 * 60 * 1000)]) {
      await db.insert(schema.usageCounters).values({
        id: crypto.randomUUID(),
        userId,
        metric: 'expert_messages',
        period: periodFor('day', timeZoneForCountry('JO'), day).key,
        used: 1000,
        createdAt: now,
        updatedAt: now,
      });
    }

    const photoId = crypto.randomUUID();
    const jpeg = await createSmallJpeg(120, 90);
    const photoFile = fileInfo(userId, photoId, 'photo.jpg');
    fs.mkdirSync(path.dirname(photoFile.path), { recursive: true });
    fs.writeFileSync(photoFile.path, jpeg);
    await db.insert(schema.uploads).values({
      id: photoId, userId, kind: 'image', mime: 'image/jpeg', size: jpeg.byteLength,
      storageKey: photoFile.storageKey, thumbKey: null,
      originalName: 'washer-drain-filter.jpg', width: 120, height: 90,
      sha256: crypto.createHash('sha256').update(jpeg).digest('hex'),
      createdAt: now, updatedAt: now,
    });

    const audioId = crypto.randomUUID();
    const wav = createWavFixture(512);
    const audioFile = fileInfo(userId, audioId, 'voice.wav');
    fs.mkdirSync(path.dirname(audioFile.path), { recursive: true });
    fs.writeFileSync(audioFile.path, wav);
    await db.insert(schema.uploads).values({
      id: audioId, userId, kind: 'audio', mime: 'audio/wav', size: wav.byteLength,
      storageKey: audioFile.storageKey, thumbKey: null,
      originalName: 'voice-note.wav', durationS: 1,
      sha256: crypto.createHash('sha256').update(wav).digest('hex'),
      createdAt: now, updatedAt: now,
    });

    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId, userId, categorySlug: 'appliances',
      title: 'Washing machine <script>window.__sanadXss=1</script> E18 will not drain',
      goal: 'My Bosch WAN28281GB shows E18 and stops with water in the drum. I checked the hose and want to clean the drain pump filter.',
      kind: 'repair', status: 'ready',
      search: toSearchVector('Washing machine E18 Bosch WAN28281GB drain pump filter') as unknown as string,
      createdAt: now, updatedAt: now,
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(), projectId, uploadId: photoId, role: 'before', createdAt: now,
    });

    const guideId = crypto.randomUUID();
    const guideContent = readJson('tests/fixtures/guides/appliances.en.json');
    const stepKey =
      (guideContent.steps as Array<{ key?: string }> | undefined)?.[0]?.key ?? 'step_1';
    await db.insert(schema.guides).values({
      id: guideId, projectId, version: 1, locale: 'en', content: guideContent,
      riskLevel: 'low', status: 'ready', trust: 'general_ai', checks: {},
      createdAt: now, updatedAt: now,
    });
    await db.update(schema.projects).set({ activeGuideId: guideId }).where(eq(schema.projects.id, projectId));

    const identificationId = crypto.randomUUID();
    const identificationResult: IdentificationResult = {
      itemType: 'Washing machine',
      attributes: [
        { key: 'manufacturer', label: 'Manufacturer', value: 'Bosch', confidence: 95, basis: 'read_from_label', evidence: 'Rating plate' },
        { key: 'model', label: 'Model', value: 'WAN28281GB', confidence: 95, basis: 'read_from_label', evidence: 'Rating plate' },
      ],
      candidates: [{ name: 'Washing machine WAN28281GB', confidence: 95, reasons: ['Front-loading drum and rating plate'], against: [] }],
      possibleFaults: [], needed: [], enoughToProceed: true, reasonIfNot: null,
      safetyNow: null, confirmedWithDoubt: false, selectedCandidate: 'Washing machine WAN28281GB',
    };
    await db.insert(schema.identifications).values({
      id: identificationId, projectId, version: 1, status: 'confirmed',
      confirmedByUserAt: now,
      result: identificationResult,
      createdAt: now, updatedAt: now,
    });
    await db.update(schema.projects)
      .set({ confirmedIdentificationId: identificationId, status: 'ready' })
      .where(eq(schema.projects.id, projectId));

    const product = buildConfirmedProduct(identificationResult);
    if (product) {
      const queries = buildManualSearchQueries(product);
      const storedQuery = formatManualSearchQuery(queries);
      const suggestionHtml =
        '<!doctype html><html><head><style>.related{padding:8px;font-family:sans-serif;color:#0b5563}.related a{color:#0b5563}</style></head><body><div class="related"><strong>Related searches</strong><ul><li><a href="https://www.google.com/search?q=Bosch+WAN28281GB+service+manual" target="_blank" rel="noopener noreferrer">Bosch WAN28281GB service manual</a></li><li><a href="https://www.google.com/search?q=WAN28281GB+E18+drain+pump" target="_blank" rel="noopener noreferrer">WAN28281GB E18 drain pump</a></li></ul></div></body></html>';
      await db.insert(schema.manualSearches).values({
        id: crypto.randomUUID(), userId, projectId, query: storedQuery,
        answer: {
          text: 'The Bosch service manual lists the drain pump filter under the lower flap for error E18.',
          citations: [], suggestionsHtml: [suggestionHtml], queries,
        },
        expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), createdAt: now,
      });
    }

    await db.insert(schema.projectEvents).values({
      id: crypto.randomUUID(), projectId, type: 'created',
      data: { title: 'Washing machine E18' }, createdAt: now,
    });
    await db.insert(schema.projectRecords).values({
      id: crypto.randomUUID(), projectId, userId,
      summary: {
        version: 1,
        title: 'Cleared the drain pump filter on my washing machine',
        goal: 'Washing machine shows E18 and will not drain',
        kind: 'repair',
        category: 'Home appliances',
        categorySlug: 'appliances',
        manufacturer: 'Bosch',
        model: 'WAN28281GB',
        itemType: 'Washing machine',
        engineCode: null,
        components: [],
        symptoms: ['E18 on the display', 'Water stays in the drum'],
        sentences: [
          'The washing machine showed E18 with water left in the drum.',
          'I drained the water into a tray, removed the pump filter and cleared the lint from the impeller.',
        ],
        cause: 'Lint and a hairpin blocked the drain pump filter.',
        solution: 'Emptied the filter housing and removed lint from the pump impeller.',
        problems: [],
        partsUsed: [],
        toolsUsed: [],
        outcome: 'solved',
        parts: [],
        tools: [],
        stepsDone: [],
        rating: 5,
        notes: null,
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
          expected: [],
          wrongSigns: [],
          wrongSignsChecked: true,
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
        photoRoles: { [photoId]: 'before' },
        photos: { before: [], during: [], after: [] },
        sources: {
          yourRecords: [],
          verifiedCommunity: [],
          generalKnowledge: [],
          manufacturerDocuments: [],
        },
        editedFields: [],
        hidden: false,
      },
      hidden: false,
      search: toSearchVector('washing machine E18 drain pump filter lint impeller') as unknown as string,
      createdAt: now, updatedAt: now,
    });

    const docId = crypto.randomUUID();
    const pdfBuffer = buildTextPdf([
      'Bosch WAN28281GB service manual. Error E18 means the drain pump filter is blocked. Unplug the machine, open the lower flap and drain into a tray before turning the filter cap.',
    ]);
    const docFile = fileInfo(userId, docId, 'manual.pdf');
    fs.mkdirSync(path.dirname(docFile.path), { recursive: true });
    fs.writeFileSync(docFile.path, pdfBuffer);
    await db.insert(schema.documents).values({
      id: docId, ownerId: userId, title: 'Bosch WAN28281GB service manual',
      publisher: 'Bosch', sourceType: 'manufacturer', storageKey: docFile.storageKey,
      mime: 'application/pdf',
      contentSha256: crypto.createHash('sha256').update(pdfBuffer).digest('hex'),
      models: ['WAN28281GB'], language: 'en', pages: 1, status: 'ready',
      createdAt: now, updatedAt: now,
    });
    await db.insert(schema.documentPages).values({
      id: crypto.randomUUID(), documentId: docId, page: 1,
      text: 'E18 means the drain pump filter is blocked. Unplug the machine, open the lower flap and drain into a tray before turning the filter cap.',
      createdAt: now,
    });
    await db.insert(schema.documentChunks).values({
      id: crypto.randomUUID(), documentId: docId, pageFrom: 1, pageTo: 1,
      section: 'Drain pump',
      text: 'E18 means the drain pump filter is blocked. Unplug the machine, open the lower flap and drain into a tray before turning the filter cap.',
      search: toSearchVector('E18 drain pump filter blocked unplug lower flap tray filter cap') as unknown as string,
      createdAt: now,
    });
    await db.insert(schema.projectDocuments).values({
      id: crypto.randomUUID(), projectId, documentId: docId, fits: true, createdAt: now,
    });

    const farmProjectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: farmProjectId, userId, categorySlug: 'agriculture',
      title: 'Water a small tomato plot with drip lines',
      goal: 'I want a simple drip irrigation plan for twelve tomato plants behind my house in Amman.',
      kind: 'build', status: 'ready',
      search: toSearchVector('drip irrigation tomato plot Amman') as unknown as string,
      createdAt: now, updatedAt: now,
    });

    const postId = crypto.randomUUID();
    const postBody =
      'I put a shallow tray under the lower flap, unscrewed the cap slowly and pulled out lint and a hairpin. The washer drained on the next cycle.';
    await db.insert(schema.posts).values({
      id: postId, userId, projectId, kind: 'project',
      title: 'Cleaned the drain pump filter and E18 went away', body: postBody,
      categorySlug: 'appliances', locale: 'en', audience: 'everyone', media: [],
      share: { title: 'Cleaned the drain pump filter and E18 went away', description: postBody, outcome: 'solved' },
      status: 'published', trust: 'community', publishedAt: now, version: 1,
      createdAt: now, updatedAt: now,
    });

    const fixId = crypto.randomUUID();
    const fixContent = readJson('tests/fixtures/guides/plumbing.en.json');
    await db.insert(schema.fixLibrary).values({
      id: fixId, categorySlug: 'appliances', productType: 'washing machine',
      manufacturer: 'Bosch', modelKey: 'wan28281gb',
      faultKey: 'Washing machine shows E18 and does not drain',
      symptoms: ['E18 on the display', 'Water stays in the drum'],
      topics: ['drain pump filter'], locale: 'en', content: fixContent,
      riskLevel: 'low', trust: 'general_ai', sourceUserId: userId, uses: 2,
      solved: 2, notSolved: 0, status: 'active', embedding: null,
      search: toSearchVector('washing machine E18 does not drain drain pump filter') as unknown as string,
      version: 1, createdAt: now, updatedAt: now,
    });
    await db.insert(schema.fixLibraryVersions).values({
      fixId, version: 1, content: fixContent, note: 'Initial shared guide',
      editedBy: userId, createdAt: now,
    });

    const certificateCode = 'ABCDEFGHJKMN';
    await db.insert(schema.achievements).values({
      id: crypto.randomUUID(), userId, kind: 'certificate',
      refId: 'Home appliance maintenance starter', publicCode: certificateCode,
      data: { earnedAt: now.toISOString() }, public: true, revokedAt: null, createdAt: now,
    });

    const pieceId = crypto.randomUUID();
    const pieceSlug = 'hardening-washer-care';
    const contentEn = readJson('tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json');
    const contentAr = readJson('tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json');
    await db.insert(schema.studioPieces).values({
      id: pieceId, kind: 'tool_guide', categorySlug: 'appliances', level: 1,
      slug: pieceSlug, riskLevel: 'low', status: 'published',
      hiddenByReports: false, trust: 'general_ai', publishedVersion: 1, latestVersion: 1,
      brief: {
        title: { en: 'Check water routes before a small repair', ar: 'افحص مسارات المياه قبل الإصلاح الصغير' },
        objectives: {
          en: ['Trace a visible water route and record observations.'],
          ar: ['تتبّع مسار المياه الظاهر وسجّل الملاحظات.'],
        },
        languageFirst: 'en', documentIds: [],
      },
      createdBy: adminId, reviewedBy: adminId, reviewedAt: now,
      publishedAt: now, createdAt: now, updatedAt: now,
    });
    await db.insert(schema.studioVersions).values({
      pieceId, version: 1, content: { en: contentEn, ar: contentAr },
      checks: {}, note: 'Seed content for page checks', editedBy: adminId, createdAt: now,
    });

    const conversationId = crypto.randomUUID();
    await db.insert(schema.conversations).values({
      id: conversationId, userId, projectId, title: 'My washing machine will not drain',
      createdAt: now, updatedAt: now,
    });
    await db.insert(schema.messages).values({
      id: crypto.randomUUID(), conversationId, role: 'user',
      content: { text: 'The label reads <script>window.__sanadXss=1</script> and E18 stays on.' },
      uploadIds: [], stepKey: null, createdAt: now,
    });

    return {
      projectId, farmProjectId, projectStepKey: stepKey, handle, fixId, postId,
      lessonSlug: 'auto-tyre-sidewall-and-pressure', courseSlug: 'auto-l1-basics',
      categorySlug: 'automotive', pieceSlug, pieceId, certificateCode,
      conversationId, practicalTaskId: readFirstPracticalId(),
      userEmail: HARDENING_ACCOUNTS.user.email,
      unonboardedEmail: HARDENING_ACCOUNTS.unonboarded.email,
      reviewerEmail: HARDENING_ACCOUNTS.reviewer.email,
      adminEmail: HARDENING_ACCOUNTS.admin.email,
      userId, reviewerId, adminId, unonboardedId, uploadId: photoId,
      audioUploadId: audioId, documentId: docId, guideId,
    };
  } finally {
    await closeDb();
  }
}
