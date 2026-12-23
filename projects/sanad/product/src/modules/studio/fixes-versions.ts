import 'server-only';
import { and, eq, sql } from 'drizzle-orm';
import {
  fixLibrary,
  fixLibraryVersions,
  manufacturerDomains,
  moderationCases,
} from '@/db/schema';
import { getDb, type Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { audit } from '@/server/audit';
import { resolveStudioActor } from './review-actions';
import {
  fixRowToAdminRow,
  normalizeFixAdminOptions,
  parseFixContent,
  type AdminFixOptions,
  type AdminFixRow,
} from './fixes-admin-base';
import { diffFixContents, runFixEditableChecks } from './fixes-checks';

async function saveFixContent(
  actorId: string,
  fixId: string,
  rawContent: unknown,
  note: string | null,
  options: AdminFixOptions,
  expectedVersion: number | undefined,
  restoring: boolean,
): Promise<{ fix: AdminFixRow; content: GuideContent; version: number }> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  const parsed = guideContentSchema.safeParse(rawContent);
  if (!parsed.success) {
    throw new AppError('bad_request', 400, { detail: 'invalid_content' });
  }
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.execute(sql`SELECT id FROM fix_library WHERE id = ${fixId} FOR UPDATE`);
    const [row] = await txDb
      .select()
      .from(fixLibrary)
      .where(eq(fixLibrary.id, fixId))
      .limit(1);
    if (!row) throw new AppError('not_found', 404);
    if (expectedVersion !== undefined && expectedVersion !== row.version) {
      throw new AppError('conflict', 409, { detail: 'fix_changed' });
    }
    const before = parseFixContent(row.content);
    const domainRows = await txDb
      .select({ domain: manufacturerDomains.domain })
      .from(manufacturerDomains);
    const issues = runFixEditableChecks(before, parsed.data, row.riskLevel, {
      allowedDomains: domainRows.map((item) => item.domain),
      restoring,
    });
    if (issues.length > 0) {
      throw new AppError('bad_request', 400, { detail: 'fix_check_failed', issues });
    }
    await txDb
      .insert(fixLibraryVersions)
      .values({
        fixId,
        version: row.version,
        content: before as unknown as Record<string, unknown>,
        note: note ?? null,
        editedBy: actor.id,
        createdAt: now,
      })
      .onConflictDoUpdate({
        target: [fixLibraryVersions.fixId, fixLibraryVersions.version],
        set: {
          content: before as unknown as Record<string, unknown>,
          note: note ?? null,
          editedBy: actor.id,
          createdAt: now,
        },
      });
    const nextVersion = row.version + 1;
    const [updated] = await txDb
      .update(fixLibrary)
      .set({
        content: parsed.data as unknown as Record<string, unknown>,
        version: nextVersion,
        trust: 'general_ai',
        updatedAt: now,
      })
      .where(eq(fixLibrary.id, fixId))
      .returning();
    if (!updated) throw new AppError('internal', 500);
    await audit(
      {
        actorId: actor.id,
        action: 'studio.fix_edit',
        target: `fix:${fixId}`,
        data: { oldVersion: row.version, newVersion: nextVersion, note: note ?? null },
      },
      txDb,
    );
    return {
      fix: fixRowToAdminRow(updated, 0),
      content: parsed.data,
      version: nextVersion,
    };
  });
}

export async function editSharedFix(
  actorId: string,
  fixId: string,
  input: { content: unknown; note?: string | null; expectedVersion?: number },
  optionsInput?: AdminFixOptions | Db | null,
): Promise<{ fix: AdminFixRow; content: GuideContent; version: number }> {
  const options = normalizeFixAdminOptions(optionsInput);
  return saveFixContent(
    actorId,
    fixId,
    input?.content,
    input?.note ? String(input.note).trim().slice(0, 500) : null,
    options,
    input?.expectedVersion,
    false,
  );
}

export async function restoreSharedFix(
  actorId: string,
  fixId: string,
  version: number,
  optionsInput?: (AdminFixOptions & { expectedVersion?: number }) | Db | null,
): Promise<{ fix: AdminFixRow; content: GuideContent; version: number }> {
  const options: AdminFixOptions & { expectedVersion?: number } =
    normalizeFixAdminOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [old] = await db
    .select()
    .from(fixLibraryVersions)
    .where(
      and(eq(fixLibraryVersions.fixId, fixId), eq(fixLibraryVersions.version, version)),
    )
    .limit(1);
  if (!old) throw new AppError('not_found', 404);
  return saveFixContent(
    actorId,
    fixId,
    old.content,
    `Restored version ${version}`,
    { db, now: options.now },
    options.expectedVersion,
    true,
  );
}

export async function compareSharedFixVersions(
  fixId: string,
  fromVersion: number,
  toVersion: number,
  optionsInput?: AdminFixOptions | Db | null,
): Promise<{
  from: number;
  to: number;
  changed: Array<{ path: string; before: string; after: string }>;
  same: boolean;
}> {
  const options = normalizeFixAdminOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [fromRow] = await db
    .select()
    .from(fixLibraryVersions)
    .where(
      and(eq(fixLibraryVersions.fixId, fixId), eq(fixLibraryVersions.version, fromVersion)),
    )
    .limit(1);
  let toContent: GuideContent | null = null;
  const [toRow] = await db
    .select()
    .from(fixLibraryVersions)
    .where(
      and(eq(fixLibraryVersions.fixId, fixId), eq(fixLibraryVersions.version, toVersion)),
    )
    .limit(1);
  if (toRow) {
    toContent = parseFixContent(toRow.content);
  } else {
    const [current] = await db
      .select({ content: fixLibrary.content, version: fixLibrary.version })
      .from(fixLibrary)
      .where(eq(fixLibrary.id, fixId))
      .limit(1);
    if (current && current.version === toVersion) {
      toContent = parseFixContent(current.content);
    }
  }
  if (!fromRow || !toContent) throw new AppError('not_found', 404);
  const diff = diffFixContents(parseFixContent(fromRow.content), toContent);
  return { from: fromVersion, to: toVersion, ...diff };
}

export async function setSharedFixAction(
  actorId: string,
  fixId: string,
  action: 'hide' | 'approve' | 'queue',
  optionsInput?: AdminFixOptions | Db | null,
): Promise<{ id: string; status: string; trust: string; previousStatus: string }> {
  const options = normalizeFixAdminOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.execute(sql`SELECT id FROM fix_library WHERE id = ${fixId} FOR UPDATE`);
    const [row] = await txDb
      .select({ id: fixLibrary.id, status: fixLibrary.status, trust: fixLibrary.trust })
      .from(fixLibrary)
      .where(eq(fixLibrary.id, fixId))
      .limit(1);
    if (!row) throw new AppError('not_found', 404);
    const [openCase] = await txDb
      .select({ id: moderationCases.id })
      .from(moderationCases)
      .where(
        and(
          eq(moderationCases.targetType, 'fix'),
          eq(moderationCases.targetId, fixId),
          eq(moderationCases.status, 'waiting'),
        ),
      )
      .limit(1);
    // One place decides: with an open case that is the moderation page.
    if (openCase) throw new AppError('conflict', 409, { detail: 'open_case' });
    const next =
      action === 'hide'
        ? { status: 'hidden' as const, trust: row.trust }
        : action === 'approve'
          ? { status: 'active' as const, trust: 'expert' as const }
          : { status: 'review' as const, trust: row.trust };
    const [updated] = await txDb
      .update(fixLibrary)
      .set({ status: next.status, trust: next.trust, updatedAt: now })
      .where(eq(fixLibrary.id, fixId))
      .returning({
        id: fixLibrary.id,
        status: fixLibrary.status,
        trust: fixLibrary.trust,
      });
    if (!updated) throw new AppError('internal', 500);
    await audit(
      {
        actorId: actor.id,
        action: `studio.fix_${action}`,
        target: `fix:${fixId}`,
        data: {
          oldStatus: row.status,
          newStatus: updated.status,
          oldTrust: row.trust,
          newTrust: updated.trust,
        },
      },
      txDb,
    );
    return {
      id: updated.id,
      status: updated.status,
      trust: updated.trust,
      previousStatus: row.status,
    };
  });
}
