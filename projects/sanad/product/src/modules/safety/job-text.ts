import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { farmDesigns, identifications, projects } from '@/db/schema';
import { farmSafetySummaryFromRaw } from '@/modules/farm/design';
import {
  maskResultPersonalData,
  normalizeIdentificationResult,
} from '@/modules/identification/normalize';
import {
  identificationResultSchema,
  type IdentificationResult,
} from '@/modules/identification/types';

export type JobText = {
  /** Everything the project says about the work now, for the safety check. */
  text: string;
  /** Fingerprint (SHA-256) of that text: a saved level holds only for its own. */
  basis: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * What the confirmed product is and what may be wrong with it. Left out are
 * the app's own questions, how sure it was, and other products it considered
 * when the person chose one.
 */
function productTexts(raw: unknown): string[] {
  const parsed = identificationResultSchema.safeParse(raw);
  const result: IdentificationResult = maskResultPersonalData(
    parsed.success ? parsed.data : normalizeIdentificationResult(raw, {}),
  );
  const chosen = result.selectedCandidate?.trim();
  return [
    result.itemType,
    ...(chosen ? [chosen] : result.candidates.map((candidate) => candidate.name)),
    ...result.attributes.map((attribute) => `${attribute.label}: ${attribute.value}`),
    ...result.possibleFaults.flatMap((fault) => [fault.fault, ...fault.signs]),
    result.safetyNow ?? '',
  ]
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function farmText(row: { inputs: unknown; result: unknown }): string {
  const safety = isRecord(row.result) ? row.result.safety : null;
  if (isRecord(safety) && typeof safety.extraRiskText === 'string') {
    return safety.extraRiskText;
  }
  // A plan that cannot be built has no summary of its own.
  return farmSafetySummaryFromRaw(row.inputs).extraRiskText;
}

/**
 * Reads the tables directly: the modules for products and irrigation plans use
 * the safety module themselves. Null when the project does not exist.
 */
export async function readJobText(db: Db, projectId: string): Promise<JobText | null> {
  const [project] = await db
    .select({
      title: projects.title,
      goal: projects.goal,
      confirmedIdentificationId: projects.confirmedIdentificationId,
    })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!project) {
    return null;
  }
  const [product] = project.confirmedIdentificationId
    ? await db
        .select({ result: identifications.result })
        .from(identifications)
        .where(
          and(
            eq(identifications.id, project.confirmedIdentificationId),
            eq(identifications.projectId, projectId),
            eq(identifications.status, 'confirmed'),
          ),
        )
        .limit(1)
    : [];
  const [design] = await db
    .select({ inputs: farmDesigns.inputs, result: farmDesigns.result })
    .from(farmDesigns)
    .where(eq(farmDesigns.projectId, projectId))
    .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
    .limit(1);

  const parts = [
    project.title.trim(),
    (project.goal ?? '').trim(),
    (product ? productTexts(product.result) : []).join('\n'),
    design ? farmText(design) : '',
  ];
  return {
    text: parts.filter((part) => part.length > 0).join('\n'),
    basis: crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex'),
  };
}
