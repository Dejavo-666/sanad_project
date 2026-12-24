import crypto from 'node:crypto';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { toSearchVector } from '@/db/text';

export const OWNER_MARKER = 'OWNERMARKERQX7';

export type OwnershipFixture = {
  userA: string;
  userB: string;
  projectId: string;
  documentId: string;
  uploadId: string;
  jobId: string;
  conversationId: string;
  messageId: string;
  noticeId: string;
  postId: string;
  commentId: string;
  organizationId: string;
  inviteId: string;
  identificationId: string;
  measurementId: string;
  guideId: string;
  recordId: string;
  moderationCaseId: string;
  practicalTaskId: string;
  submissionId: string;
  pieceId: string;
  reportId: string;
  marker: string;
};

export async function seedOwnershipFixture(
  db: Db,
): Promise<OwnershipFixture> {
  const now = new Date();
  const userA = crypto.randomUUID();
  const userB = crypto.randomUUID();
  for (const [id, name, email] of [
    [userA, 'Owner Alice', `owner-a-${userA.slice(0, 6)}@example.invalid`],
    [userB, 'Other Bob', `owner-b-${userB.slice(0, 6)}@example.invalid`],
  ] as const) {
    await db.insert(schema.user).values({
      id,
      name,
      email,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.userProfiles).values({
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale: 'en',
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
    await db.insert(schema.communityProfiles).values({
      userId: id,
      handle: `owner-${id.slice(0, 8)}`,
      displayName: `Profile ${OWNER_MARKER} ${id.slice(0, 4)}`,
      visibility: 'everyone',
      rulesAcceptedAt: now,
      rulesVersion: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  const projectId = crypto.randomUUID();
  await db.insert(schema.projects).values({
    id: projectId,
    userId: userA,
    categorySlug: null,
    title: `Owner project ${OWNER_MARKER}`,
    goal: `Owner goal ${OWNER_MARKER} that only Alice may read.`,
    kind: 'repair',
    status: 'draft',
    search: toSearchVector(`Owner project ${OWNER_MARKER}`) as unknown as string,
    createdAt: now,
    updatedAt: now,
  });

  const uploadId = crypto.randomUUID();
  await db.insert(schema.uploads).values({
    id: uploadId,
    userId: userA,
    kind: 'image',
    mime: 'image/jpeg',
    size: 4,
    storageKey: `${userA}/${uploadId}/photo.jpg`,
    thumbKey: `${userA}/${uploadId}/thumb.webp`,
    originalName: `owner-${OWNER_MARKER}.jpg`,
    width: 10,
    height: 10,
    sha256: crypto.createHash('sha256').update('owner').digest('hex'),
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.projectUploads).values({
    id: crypto.randomUUID(),
    projectId,
    uploadId,
    role: 'before',
    createdAt: now,
  });

  const documentId = crypto.randomUUID();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userA,
    title: `Owner manual ${OWNER_MARKER}`,
    publisher: 'Owner Publisher',
    sourceType: 'user',
    storageKey: `${userA}/${documentId}/source.pdf`,
    mime: 'application/pdf',
    pages: 1,
    status: 'ready',
    models: ['OWN-1'],
    language: 'en',
    createdAt: now,
    updatedAt: now,
  });

  const jobId = crypto.randomUUID();
  await db.insert(schema.jobs).values({
    id: jobId,
    type: 'documents.ingest',
    userId: userA,
    projectId,
    payload: { marker: OWNER_MARKER },
    status: 'done',
    progress: 100,
    createdAt: now,
    updatedAt: now,
  });

  const conversationId = crypto.randomUUID();
  await db.insert(schema.conversations).values({
    id: conversationId,
    userId: userA,
    projectId,
    title: `Owner conversation ${OWNER_MARKER}`,
    createdAt: now,
    updatedAt: now,
  });
  const messageId = crypto.randomUUID();
  await db.insert(schema.messages).values({
    id: messageId,
    conversationId,
    role: 'user',
    content: { text: `Private message ${OWNER_MARKER}` },
    uploadIds: [],
    stepKey: null,
    createdAt: now,
  });

  const noticeId = crypto.randomUUID();
  await db.insert(schema.moderationNotices).values({
    id: noticeId,
    userId: userA,
    kind: 'warning',
    reason: `Owner notice ${OWNER_MARKER}`,
    createdAt: now,
  });

  const postId = crypto.randomUUID();
  await db.insert(schema.posts).values({
    id: postId,
    userId: userA,
    projectId,
    kind: 'project',
    title: `Owner post ${OWNER_MARKER}`,
    body: `Owner post body ${OWNER_MARKER}`,
    categorySlug: null,
    locale: 'en',
    audience: 'everyone',
    media: [],
    share: {},
    status: 'published',
    trust: 'community',
    publishedAt: now,
    version: 1,
    createdAt: now,
    updatedAt: now,
  });
  const commentId = crypto.randomUUID();
  await db.insert(schema.comments).values({
    id: commentId,
    postId,
    userId: userA,
    body: `Owner comment ${OWNER_MARKER}`,
    status: 'published',
    version: 1,
    createdAt: now,
    updatedAt: now,
  });

  const organizationId = crypto.randomUUID();
  await db.insert(schema.organizations).values({
    id: organizationId,
    ownerId: userA,
    name: `Owner group ${OWNER_MARKER}`,
    createdAt: now,
    updatedAt: now,
  });
  const inviteId = crypto.randomUUID();
  await db.insert(schema.organizationInvites).values({
    id: inviteId,
    organizationId,
    emailNormalized: 'invitee@example.invalid',
    codeHash: crypto
      .createHash('sha256')
      .update(`invite-${OWNER_MARKER}`)
      .digest('hex'),
    createdBy: userA,
    expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
    createdAt: now,
  });

  await db.insert(schema.organizationMembers).values({
    organizationId,
    userId: userB,
    agreedAt: now,
    agreementVersion: 1,
    joinedAt: now,
  });

  const identificationId = crypto.randomUUID();
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId,
    version: 1,
    status: 'proposed',
    result: { itemType: 'Ownership fixture item' },
    createdAt: now,
    updatedAt: now,
  });

  const measurementId = crypto.randomUUID();
  await db.insert(schema.measurements).values({
    id: measurementId,
    projectId,
    name: 'Width',
    value: 10,
    unit: 'cm',
    source: 'user',
    createdAt: now,
    updatedAt: now,
  });

  const guideId = crypto.randomUUID();
  await db.insert(schema.guides).values({
    id: guideId,
    projectId,
    version: 1,
    locale: 'en',
    content: { steps: [] },
    riskLevel: 'low',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: now,
    updatedAt: now,
  });

  const recordId = crypto.randomUUID();
  await db.insert(schema.projectRecords).values({
    id: recordId,
    projectId,
    userId: userA,
    summary: {
      title: `Owner record ${OWNER_MARKER}`,
      goal: `Owner record goal ${OWNER_MARKER}`,
    },
    hidden: false,
    search: toSearchVector(`Owner record ${OWNER_MARKER}`) as unknown as string,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.projectDocuments).values({
    id: crypto.randomUUID(),
    projectId,
    documentId,
    fits: true,
    createdAt: now,
  });

  const moderationCaseId = crypto.randomUUID();
  await db.insert(schema.moderationCases).values({
    id: moderationCaseId,
    targetType: 'post',
    targetId: postId,
    version: 1,
    authorId: userA,
    status: 'waiting',
    trigger: 'submitted',
    quick: {},
    createdAt: now,
    updatedAt: now,
  });

  const [course] = await db
    .select({ id: schema.courses.id })
    .from(schema.courses)
    .limit(1);
  if (!course) {
    throw new Error('The academy content must be seeded before the ownership fixture.');
  }
  const practicalTaskId = crypto.randomUUID();
  await db.insert(schema.practicalTasks).values({
    id: practicalTaskId,
    courseId: course.id,
    title: {
      en: `Ownership practical ${OWNER_MARKER}`,
      ar: `تمرين الملكية ${OWNER_MARKER}`,
    },
    instructions: { en: ['Inspect the item'], ar: ['افحص العنصر'] },
    rubric: [],
    createdAt: now,
    updatedAt: now,
  });
  const submissionId = crypto.randomUUID();
  await db.insert(schema.practicalSubmissions).values({
    id: submissionId,
    taskId: practicalTaskId,
    userId: userA,
    uploadIds: [],
    notes: `Owner evidence ${OWNER_MARKER}`,
    status: 'submitted',
    ownWorkConfirmedAt: now,
    locale: 'en',
    createdAt: now,
    updatedAt: now,
  });

  const pieceId = crypto.randomUUID();
  await db.insert(schema.studioPieces).values({
    id: pieceId,
    kind: 'tool_guide',
    categorySlug: 'appliances',
    level: 1,
    slug: `ownership-piece-${pieceId.slice(0, 8)}`,
    riskLevel: 'low',
    status: 'review',
    hiddenByReports: false,
    trust: 'general_ai',
    latestVersion: 1,
    brief: {
      title: {
        en: `Ownership piece ${OWNER_MARKER}`,
        ar: `قطعة الملكية ${OWNER_MARKER}`,
      },
      objectives: { en: ['Inspect the item'], ar: ['افحص العنصر'] },
      languageFirst: 'en',
      documentIds: [],
    },
    createdBy: userA,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.studioVersions).values({
    pieceId,
    version: 1,
    content: { en: {}, ar: {} },
    checks: {},
    note: 'Ownership fixture version',
    editedBy: userA,
    createdAt: now,
  });
  const reportId = crypto.randomUUID();
  await db.insert(schema.reports).values({
    id: reportId,
    reporterId: userB,
    targetType: 'piece',
    targetId: pieceId,
    reason: `Ownership fixture report ${OWNER_MARKER}`,
    status: 'open',
    createdAt: now,
    updatedAt: now,
  });

  return {
    userA,
    userB,
    projectId,
    documentId,
    uploadId,
    jobId,
    conversationId,
    messageId,
    noticeId,
    postId,
    commentId,
    organizationId,
    inviteId,
    identificationId,
    measurementId,
    guideId,
    recordId,
    moderationCaseId,
    practicalTaskId,
    submissionId,
    pieceId,
    reportId,
    marker: OWNER_MARKER,
  };
}
