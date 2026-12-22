import 'server-only';
import { and, desc, eq, sql, type SQL } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { moderationCases, reports } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { resolveModerationDb } from './db';
import {
  buildQueueItems,
  hasAiFlag,
  hasRulesHit,
  normalizeAi,
  normalizeQuick,
  normalizeReasonRecord,
  type QueueViewer,
} from './queue-view';
import {
  MODERATION_QUEUE_PAGE_SIZE,
  type ModerationCaseList,
  type ModerationCaseQuery,
} from './types';

export type { QueueViewer } from './queue-view';

type CursorPayload = { t: string; i: string };

function encodeCursor(date: Date, id: string): string {
  return Buffer.from(
    JSON.stringify({ t: date.toISOString(), i: id }),
    'utf8',
  ).toString('base64url');
}

function decodeCursor(raw: string): CursorPayload {
  let parsed: Partial<CursorPayload>;
  try {
    parsed = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8'),
    ) as Partial<CursorPayload>;
  } catch {
    throw new AppError('bad_request', 400, { detail: 'invalid_cursor' });
  }
  if (
    typeof parsed.t === 'string' &&
    typeof parsed.i === 'string' &&
    !Number.isNaN(Date.parse(parsed.t))
  ) {
    return { t: parsed.t, i: parsed.i };
  }
  throw new AppError('bad_request', 400, { detail: 'invalid_cursor' });
}

function normalizeType(
  raw: string | undefined,
): 'post' | 'comment' | 'lesson' | 'fix' | null {
  if (!raw) return null;
  if (raw === 'posts') return 'post';
  if (raw === 'comments') return 'comment';
  if (raw === 'lessons') return 'lesson';
  if (raw === 'fixes') return 'fix';
  if (raw === 'post' || raw === 'comment' || raw === 'lesson' || raw === 'fix') {
    return raw;
  }
  return null;
}

function normalizeReason(
  raw: string | undefined,
): 'reports' | 'ai' | 'rules' | 'request' | null {
  if (!raw) return null;
  if (raw === 'reports') return 'reports';
  if (raw === 'ai' || raw === 'ai_flagged') return 'ai';
  if (raw === 'rules' || raw === 'rules_flagged') return 'rules';
  if (raw === 'request' || raw === 'requested' || raw === 'review_requested') {
    return 'request';
  }
  return null;
}

export async function listModerationCases(
  viewer: QueueViewer,
  query: ModerationCaseQuery = {},
  opts: { db?: Db } = {},
): Promise<ModerationCaseList> {
  if (viewer.role !== 'reviewer' && viewer.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  }
  const db = await resolveModerationDb(opts.db);
  const pageSize = Math.max(
    1,
    Math.min(50, query.limit ?? MODERATION_QUEUE_PAGE_SIZE),
  );
  const statusFilter = query.status ?? 'waiting';
  const typeFilter = normalizeType(query.type);
  const reasonFilter = normalizeReason(query.reason);
  const conditions: SQL[] = [];
  if (statusFilter !== 'all') {
    conditions.push(eq(moderationCases.status, statusFilter));
  }
  if (typeFilter) {
    conditions.push(eq(moderationCases.targetType, typeFilter));
  }
  if (query.cursor) {
    const cursor = decodeCursor(query.cursor);
    conditions.push(
      sql`(${moderationCases.createdAt}, ${moderationCases.id}) < (${cursor.t}::timestamptz, ${cursor.i})`,
    );
  }
  const fetchLimit = reasonFilter ? 1000 : pageSize + 1;
  const rawRows = await db
    .select()
    .from(moderationCases)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(moderationCases.createdAt), desc(moderationCases.id))
    .limit(fetchLimit);

  const rowsWithParts = rawRows.map((row) => ({
    row,
    quick: normalizeQuick(row.quick),
    ai: normalizeAi(row.ai),
    reason: normalizeReasonRecord(row.reason),
  }));

  let filtered = rowsWithParts;
  if (reasonFilter) {
    if (reasonFilter === 'reports' && rawRows.length > 0) {
      const openReportRows = await db
        .select({ targetType: reports.targetType, targetId: reports.targetId })
        .from(reports)
        .where(sql`${reports.status} in ('open', 'reviewing')`);
      const reportedKeys = new Set(
        openReportRows.map((report) => `${report.targetType}:${report.targetId}`),
      );
      filtered = rowsWithParts.filter(
        ({ row }) =>
          row.trigger === 'reports' ||
          reportedKeys.has(`${row.targetType}:${row.targetId}`),
      );
    } else if (reasonFilter === 'ai') {
      filtered = rowsWithParts.filter(({ ai }) => hasAiFlag(ai));
    } else if (reasonFilter === 'rules') {
      filtered = rowsWithParts.filter(({ quick }) => hasRulesHit(quick));
    } else if (reasonFilter === 'request') {
      filtered = rowsWithParts.filter(
        ({ row }) => row.trigger === 'review_request',
      );
    }
  }

  const hasMore = filtered.length > pageSize;
  const page = filtered.slice(0, pageSize);
  const items = await buildQueueItems(db, viewer, page);
  const last = page.at(-1)?.row;
  return {
    items,
    nextCursor:
      hasMore && last ? encodeCursor(last.createdAt, last.id) : null,
  };
}
