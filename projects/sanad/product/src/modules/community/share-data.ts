import 'server-only';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  documents,
  projectUploads,
  projects,
  uploads,
} from '@/db/schema';
import { listFacts } from '@/modules/claims/facts';
import { getConfirmedProduct } from '@/modules/identification/service';
import { getProjectPhotoRoles, getRecord } from '@/modules/records/service';
import { AppError } from '@/lib/errors';
import { logEvent } from '@/server/log';
import type { ShareSourceFact, ShareSourceInput } from './share';
import type { ShareChoices, ShareSnapshot } from './types';
import { buildShareSnapshot } from './share';

export type SharePhotoSource = {
  id: string;
  originalName: string;
  storageKey: string;
};

export type LoadedShareSource = {
  projectId: string;
  projectTitle: string;
  categorySlug: string | null;
  source: ShareSourceInput;
  beforePhotos: SharePhotoSource[];
  afterPhotos: SharePhotoSource[];
};

export type ShareDataOptions = { db?: Db };

export async function loadShareSource(
  userId: string,
  projectId: string,
  opts: ShareDataOptions = {},
): Promise<LoadedShareSource> {
  const db = opts.db ?? (await getDb());
  const [projectRow] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }

  const [record, photoRoles, product, facts] = await Promise.all([
    getRecord(userId, projectRow.id, { db }).catch((error) => {
      if (error instanceof AppError && error.code === 'not_found') return null;
      throw error;
    }),
    getProjectPhotoRoles(userId, projectRow.id, { db }),
    getConfirmedProduct(userId, projectRow.id, { db }).catch((error) => {
      logEvent('warn', 'community.share_confirmed_product_failed', {
        projectId: projectRow.id,
        message: error instanceof Error ? error.message : String(error),
      });
      return null;
    }),
    listFacts(projectRow.id, { verified: true, db }),
  ]);

  const factDocumentIds = Array.from(
    new Set(
      facts
        .map((fact) => fact.documentId)
        .filter((id): id is string => typeof id === 'string' && id.length > 0),
    ),
  );
  const documentRows = factDocumentIds.length > 0
    ? await db
        .select({ id: documents.id, title: documents.title, pages: documents.pages })
        .from(documents)
        .where(and(eq(documents.ownerId, userId), inArray(documents.id, factDocumentIds)))
    : [];
  const documentsById: Record<string, { title: string; pages: number }> = {};
  for (const row of documentRows) {
    documentsById[row.id] = { title: row.title, pages: row.pages };
  }

  const sourceFacts: ShareSourceFact[] = facts.map((fact) => {
    const doc = fact.documentId ? documentsById[fact.documentId] : undefined;
    return {
      value: fact.value,
      unit: fact.unit,
      page: fact.page,
      pages: doc?.pages ?? null,
      documentTitle: fact.documentTitle ?? doc?.title ?? '',
      documentId: fact.documentId,
      trust: fact.trust,
    };
  });

  const photoRows = await db
    .select({
      id: uploads.id,
      originalName: uploads.originalName,
      storageKey: uploads.storageKey,
    })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(
      and(
        eq(projectUploads.projectId, projectRow.id),
        eq(uploads.userId, userId),
      ),
    )
    .orderBy(asc(projectUploads.createdAt), asc(projectUploads.id));

  const beforePhotos: SharePhotoSource[] = [];
  const afterPhotos: SharePhotoSource[] = [];
  for (const row of photoRows) {
    const role = photoRoles[row.id];
    if (role === 'before') beforePhotos.push(row);
    if (role === 'after') afterPhotos.push(row);
  }

  const source: ShareSourceInput = {
    project: {
      title: projectRow.title,
      goal: projectRow.goal,
      outcome: projectRow.outcome,
      categorySlug: projectRow.categorySlug,
    },
    record: record ? { summary: record.summary } : null,
    photoRoles: photoRoles as Record<string, string>,
    photos: {
      before: beforePhotos.map((photo) => photo.id),
      after: afterPhotos.map((photo) => photo.id),
    },
    product: product
      ? { manufacturer: product.manufacturer, model: product.model }
      : null,
    facts: sourceFacts,
    documents: documentsById,
  };

  return {
    projectId: projectRow.id,
    projectTitle: projectRow.title,
    categorySlug: projectRow.categorySlug,
    source,
    beforePhotos,
    afterPhotos,
  };
}

export function buildProjectSnapshot(
  loaded: LoadedShareSource,
  choices: ShareChoices,
): ShareSnapshot {
  return buildShareSnapshot(loaded.source, choices);
}
