import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { guides, projects } from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  guideContentSchema,
  type GuideContent,
  type GuideView,
} from './types';
export {
  resolveTokens,
  type GuideFactLookup,
  type ResolvedTokenCheckPart,
  type ResolvedTokenFactPart,
  type ResolvedTokenPart,
  type ResolvedTokenTextPart,
} from './tokens';

export function parseStoredGuideContent(raw: unknown): GuideContent {
  const parsed = guideContentSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  const record =
    typeof raw === 'object' && raw !== null && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const fallback = {
    overview: record.overview ?? {},
    tools: Array.isArray(record.tools) ? record.tools : [],
    materials: Array.isArray(record.materials) ? record.materials : [],
    preparation: record.preparation ?? {},
    steps: Array.isArray(record.steps) ? record.steps : [],
    troubleshooting: Array.isArray(record.troubleshooting)
      ? record.troubleshooting
      : [],
    finalCheck: record.finalCheck ?? {},
    emergency: record.emergency ?? {},
    sources: Array.isArray(record.sources) ? record.sources : [],
  };
  const retried = guideContentSchema.safeParse(fallback);
  if (retried.success) {
    return retried.data;
  }
  return guideContentSchema.parse({
    overview: {},
    preparation: {},
    finalCheck: {},
    emergency: {},
  });
}

export function toGuideView(row: typeof guides.$inferSelect): GuideView {
  const checks =
    typeof row.checks === 'object' &&
    row.checks !== null &&
    !Array.isArray(row.checks)
      ? row.checks
      : {};
  return {
    id: row.id,
    projectId: row.projectId,
    version: row.version,
    locale: row.locale,
    content: parseStoredGuideContent(row.content),
    riskLevel: row.riskLevel,
    status: row.status,
    trust: row.trust,
    checks,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getActiveGuide(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<GuideView | null> {
  const db = opts.db ?? (await getDb());
  const [projectRow] = await db
    .select({
      id: projects.id,
      activeGuideId: projects.activeGuideId,
    })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }
  if (!projectRow.activeGuideId) {
    return null;
  }
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(
      and(
        eq(guides.id, projectRow.activeGuideId),
        eq(guides.projectId, projectId),
      ),
    )
    .limit(1);
  return guideRow ? toGuideView(guideRow) : null;
}
