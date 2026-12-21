import 'server-only';
import { and, eq } from 'drizzle-orm';
import arFixes from '../../../messages/ar/fixes.json' with { type: 'json' };
import enFixes from '../../../messages/en/fixes.json' with { type: 'json' };
import { fixLibrary } from '@/db/schema';
import { extractFacts, listFacts } from '@/modules/claims/facts';
import {
  collectGuideTextFields,
  setGuideValueAtPath,
} from '@/modules/guides/checks';
import { parseStoredGuideContent } from '@/modules/guides/compose';
import type { GuideReuseContext, ReuseCandidate } from '@/modules/guides/reuse';
import type { GuideContent } from '@/modules/guides/types';
import { listMeasurements } from '@/modules/identification/service';
import { logEvent } from '@/server/log';
import {
  buildFixAdaptSystemPrompt,
  buildFixAdaptUserPrompt,
} from './prompts';
import {
  FIX_ADAPT_PURPOSE,
  type FixView,
} from './types';
import { guideContentSchema } from '@/modules/guides/types';

function toFixView(row: typeof fixLibrary.$inferSelect): FixView {
  return {
    id: row.id,
    categorySlug: row.categorySlug,
    productType: row.productType,
    manufacturer: row.manufacturer,
    modelKey: row.modelKey,
    faultKey: row.faultKey,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    topics: Array.isArray(row.topics) ? row.topics : [],
    locale: row.locale,
    content: parseStoredGuideContent(row.content),
    riskLevel: row.riskLevel,
    trust: row.trust,
    uses: row.uses,
    solved: row.solved,
    notSolved: row.notSolved,
    status: row.status,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function replaceNeedTokens(
  content: GuideContent,
  locale: 'en' | 'ar',
): GuideContent {
  const template =
    locale === 'ar'
      ? String(arFixes.page.needLookup)
      : String(enFixes.page.needLookup);
  const fields = collectGuideTextFields(content);
  for (const field of fields) {
    if (!/\{\{\s*need\s*:[^{}]+\}\}/i.test(field.value)) {
      continue;
    }
    const next = field.value.replace(
      /\{\{\s*need\s*:\s*([^{}]+?)\s*\}\}/gi,
      (_match, rawName) => {
        const name = String(rawName ?? '').trim();
        return template.replace('{name}', name);
      },
    );
    setGuideValueAtPath(content, field.path, next);
  }
  return content;
}

export async function adaptFix(
  ctx: GuideReuseContext,
  projectId: string,
  candidate: ReuseCandidate,
): Promise<GuideContent> {
  const db = ctx.db;
  const pid = projectId || ctx.projectId;
  const [fixRow] = await db
    .select()
    .from(fixLibrary)
    .where(
      and(
        eq(fixLibrary.id, candidate.fixId),
        eq(fixLibrary.status, 'active'),
      ),
    )
    .limit(1);
  if (!fixRow) {
    throw new Error('fix_not_found');
  }
  const fix = toFixView(fixRow);
  const topics = fix.topics.filter(
    (topic): topic is string => typeof topic === 'string' && topic.trim().length > 0,
  );
  const documents = ctx.documents ?? [];

  try {
    await extractFacts(
      {
        id: pid,
        userId: ctx.userId,
        title: ctx.project?.title ?? null,
        goal: ctx.project?.goal ?? null,
        categorySlug: ctx.project?.categorySlug ?? null,
        product: ctx.product,
      },
      topics,
      {
        db,
        ai: ctx.ai,
        userId: ctx.userId,
        product: ctx.product,
        ...(documents.length > 0
          ? { allowedDocumentIds: documents.map((doc) => doc.id) }
          : {}),
      },
    );
  } catch (error) {
    logEvent('warn', 'fixes.adapt_facts_failed', {
      projectId: pid,
      fixId: candidate.fixId,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }

  const [verifiedFacts, measurements] = await Promise.all([
    listFacts(pid, { verified: true, db }).catch(() => []),
    listMeasurements(pid, { db }).catch(() => [...(ctx.measurements ?? [])]),
  ]);

  const raw = await ctx.ai.generate(
    {
      userId: ctx.userId,
      purpose: FIX_ADAPT_PURPOSE,
      projectId: pid,
    },
    {
      schema: guideContentSchema,
      system: buildFixAdaptSystemPrompt({
        locale: ctx.locale,
        experience: ctx.experience,
      }),
      parts: [
        {
          kind: 'text',
          text: buildFixAdaptUserPrompt({
            locale: ctx.locale,
            fix,
            product: ctx.product,
            project: {
              title: ctx.project?.title ?? null,
              goal: ctx.project?.goal ?? null,
              kind: ctx.project?.kind ?? null,
              categorySlug: ctx.project?.categorySlug ?? null,
            },
            measurements,
            facts: verifiedFacts.length > 0 ? verifiedFacts : (ctx.facts ?? []),
            risk: ctx.risk,
            country: ctx.country,
            units: ctx.units,
            experience: ctx.experience,
            doubt: ctx.doubt,
          }),
        },
      ],
      tier: 'main',
      maxOutputTokens: 12000,
    },
  );
  const parsed = guideContentSchema.parse(raw);
  return replaceNeedTokens(parsed, ctx.locale);
}

export const adaptReusableFix = adaptFix;
