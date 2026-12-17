import 'server-only';
import crypto from 'node:crypto';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  fixLibrary,
  fixLibraryUses,
  guides,
  projectEvents,
  type FixUseOutcome,
} from '@/db/schema';
import type { CompletionListener } from '@/modules/records/service';
import { logEvent } from '@/server/log';

const VALID_OUTCOMES = new Set<string>([
  'solved',
  'partly',
  'not_solved',
  'handed_to_professional',
]);

type FixCompletionContext = {
  db?: Db;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function applyFixCounter(
  db: Db,
  fixId: string,
  outcome: string,
  now: Date,
): Promise<void> {
  if (outcome !== 'solved' && outcome !== 'not_solved') {
    return;
  }
  const updateValues =
    outcome === 'solved'
      ? { solved: sql`${fixLibrary.solved} + 1`, updatedAt: now }
      : { notSolved: sql`${fixLibrary.notSolved} + 1`, updatedAt: now };
  const [updated] = await db
    .update(fixLibrary)
    .set(updateValues)
    .where(eq(fixLibrary.id, fixId))
    .returning({
      solved: fixLibrary.solved,
      notSolved: fixLibrary.notSolved,
    });
  if (!updated) {
    return;
  }
  if (updated.notSolved >= 3 && updated.notSolved > 2 * updated.solved) {
    await db
      .update(fixLibrary)
      .set({ status: 'review', updatedAt: now })
      .where(and(eq(fixLibrary.id, fixId), eq(fixLibrary.status, 'active')));
  }
}

async function recordReusedOutcome(
  db: Db,
  input: {
    fixId: string;
    projectId: string;
    guideId: string;
    outcome: string;
    now: Date;
  },
): Promise<void> {
  const validOutcome = VALID_OUTCOMES.has(input.outcome)
    ? (input.outcome as FixUseOutcome)
    : null;
  if (validOutcome === null) {
    return;
  }
  const [existingUse] = await db
    .select({ id: fixLibraryUses.id, outcome: fixLibraryUses.outcome })
    .from(fixLibraryUses)
    .where(
      and(
        eq(fixLibraryUses.fixId, input.fixId),
        eq(fixLibraryUses.guideId, input.guideId),
      ),
    )
    .limit(1);
  if (!existingUse) {
    const result = await db
      .insert(fixLibraryUses)
      .values({
        id: crypto.randomUUID(),
        fixId: input.fixId,
        projectId: input.projectId,
        guideId: input.guideId,
        outcome: validOutcome,
        createdAt: input.now,
      })
      .onConflictDoNothing()
      .returning({ id: fixLibraryUses.id });
    if (result.length === 0) {
      return;
    }
    await db
      .update(fixLibrary)
      .set({ uses: sql`${fixLibrary.uses} + 1`, updatedAt: input.now })
      .where(eq(fixLibrary.id, input.fixId));
    await applyFixCounter(db, input.fixId, input.outcome, input.now);
    return;
  }
  if (existingUse.outcome !== null) {
    return;
  }
  if (validOutcome === null) {
    return;
  }
  const updated = await db
    .update(fixLibraryUses)
    .set({ outcome: validOutcome })
    .where(
      and(
        eq(fixLibraryUses.id, existingUse.id),
        isNull(fixLibraryUses.outcome),
      ),
    )
    .returning({ id: fixLibraryUses.id });
  if (updated.length === 0) {
    return;
  }
  await applyFixCounter(db, input.fixId, input.outcome, input.now);
}

type GlobalWithFixOutcomeDb = typeof globalThis & {
  __sanadActiveTestDb__?: Db | null;
  __sanadFixJobDeps__?: { db?: Db } | null;
};

export const fixOutcomeListener: CompletionListener = async (
  payload,
  context?: FixCompletionContext,
) => {
  try {
    const store = globalThis as GlobalWithFixOutcomeDb;
    const db =
      context?.db ??
      store.__sanadActiveTestDb__ ??
      store.__sanadFixJobDeps__?.db ??
      (await getDb());
    const now = new Date();
    const projectId = payload.projectId;
    const guideId = payload.guideId;
    if (!projectId || !guideId) {
      return;
    }

    const [guideRow] = await db
      .select({ checks: guides.checks })
      .from(guides)
      .where(eq(guides.id, guideId))
      .limit(1);

    if (guideRow && isRecord(guideRow.checks)) {
      const reusedFrom = isRecord(guideRow.checks.reusedFrom)
        ? guideRow.checks.reusedFrom
        : null;
      const fixId =
        reusedFrom && typeof reusedFrom.fixId === 'string'
          ? reusedFrom.fixId.trim()
          : '';
      if (fixId) {
        await recordReusedOutcome(db, {
          fixId,
          projectId,
          guideId,
          outcome: payload.outcome,
          now,
        });
      }
    }

    // The project the fix came from counts the same way.
    let sourceFixes = await db
      .select({ id: fixLibrary.id })
      .from(fixLibrary)
      .where(eq(fixLibrary.sourceGuideId, guideId));
    if (sourceFixes.length === 0) {
      const projectGuideRows = await db
        .select({ id: guides.id })
        .from(guides)
        .where(eq(guides.projectId, projectId));
      const ids = projectGuideRows.map((row) => row.id);
      if (ids.length > 0) {
        sourceFixes = await db
          .select({ id: fixLibrary.id })
          .from(fixLibrary)
          .where(inArray(fixLibrary.sourceGuideId, ids));
      }
    }
    if (sourceFixes.length > 0) {
      const completionEvents = await db
        .select({ id: projectEvents.id })
        .from(projectEvents)
        .where(
          and(
            eq(projectEvents.projectId, projectId),
            eq(projectEvents.type, 'records.completed'),
          ),
        );
      // A project can be completed/edited more than once; count its outcome
      // for the source fix once.
      if (completionEvents.length <= 1) {
        for (const fix of sourceFixes) {
          await applyFixCounter(db, fix.id, payload.outcome, now);
        }
      }
    }
  } catch (error) {
    logEvent('warn', 'fixes.outcome_failed', {
      projectId: payload.projectId,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }
};

export function registerFixOutcomeListener(
  listeners: CompletionListener[],
): void {
  if (!listeners.includes(fixOutcomeListener)) {
    listeners.push(fixOutcomeListener);
  }
}
