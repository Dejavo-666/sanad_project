import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  checklistItems,
  guideProgress,
  guides,
  projects,
  visuals,
  type LocaleCode,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { toGuideView } from '@/modules/guides/compose';
import { withGuideVersionLock } from '@/modules/guides/service';
import {
  getUntranslatedPaths,
  isRecord,
  normalizeOptions,
  requireOwnedProject,
  type TranslateGuideOptions,
  type TranslateGuideResult,
} from './translate-shared';

// Switching a project between language twins of the same guide version, and copying
// progress, checklist ticks and ready pictures to the twin.

export async function copyGuideState(
  db: Db,
  input: {
    projectId: string;
    fromGuideId: string;
    toGuideId: string;
    now: Date;
  },
): Promise<void> {
  const progressRows = await db
    .select()
    .from(guideProgress)
    .where(
      and(
        eq(guideProgress.projectId, input.projectId),
        eq(guideProgress.guideId, input.fromGuideId),
      ),
    );
  for (const row of progressRows) {
    await db
      .insert(guideProgress)
      .values({
        id: crypto.randomUUID(),
        projectId: input.projectId,
        guideId: input.toGuideId,
        stepKey: row.stepKey,
        status: row.status,
        note: row.note,
        completedAt: row.completedAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoUpdate({
        target: [guideProgress.guideId, guideProgress.stepKey],
        set: {
          status: row.status,
          note: row.note,
          completedAt: row.completedAt,
          updatedAt: row.updatedAt,
        },
      });
  }

  const checklistRows = await db
    .select()
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, input.projectId),
        eq(checklistItems.guideId, input.fromGuideId),
      ),
    );
  for (const row of checklistRows) {
    await db
      .insert(checklistItems)
      .values({
        id: crypto.randomUUID(),
        projectId: input.projectId,
        guideId: input.toGuideId,
        kind: row.kind,
        itemKey: row.itemKey,
        checked: row.checked,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoUpdate({
        target: [checklistItems.guideId, checklistItems.kind, checklistItems.itemKey],
        set: {
          checked: row.checked,
          updatedAt: row.updatedAt,
        },
      });
  }
  void input.now;
}

export async function copyReadyVisuals(
  db: Db,
  input: {
    projectId: string;
    fromGuideId: string;
    toGuideId: string;
    now: Date;
  },
): Promise<void> {
  const rows = await db
    .select()
    .from(visuals)
    .where(
      and(
        eq(visuals.projectId, input.projectId),
        eq(visuals.guideId, input.fromGuideId),
        eq(visuals.status, 'ready'),
      ),
    );
  for (const row of rows) {
    await db.insert(visuals).values({
      id: crypto.randomUUID(),
      projectId: input.projectId,
      guideId: input.toGuideId,
      stepKey: row.stepKey,
      kind: row.kind,
      uploadId: row.uploadId,
      spec: row.spec,
      label: row.label,
      nameKey: null,
      status: 'ready',
      createdAt: input.now,
      updatedAt: input.now,
    });
  }
}

export async function switchGuideLanguage(
  userId: string,
  projectId: string,
  targetLocale: LocaleCode,
  optionsInput: TranslateGuideOptions | Db = {},
): Promise<TranslateGuideResult> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  return withGuideVersionLock(projectId, async () =>
    db.transaction(async (tx) => {
      const t = tx as unknown as Db;
      const projectRow = await requireOwnedProject(t, userId, projectId);
      if (!projectRow.activeGuideId) {
        throw new AppError('not_found', 404, { detail: 'no_active_guide' });
      }
      const [active] = await t
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.id, projectRow.activeGuideId),
            eq(guides.projectId, projectId),
          ),
        )
        .limit(1);
      if (!active) {
        throw new AppError('not_found', 404, { detail: 'no_active_guide' });
      }
      if (active.locale === targetLocale) {
        return {
          status: 'active',
          guideId: active.id,
          projectId,
          version: active.version,
          locale: active.locale,
          untranslatedPaths: getUntranslatedPaths(
            isRecord(active.checks) ? active.checks : {},
          ),
          guide: toGuideView(active),
        } satisfies TranslateGuideResult;
      }
      const twins = await t
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.projectId, projectId),
            eq(guides.version, active.version),
            eq(guides.locale, targetLocale),
          ),
        )
        .orderBy(desc(guides.createdAt), desc(guides.id));
      const twin = twins.find((row) => row.status === 'ready') ?? twins[0];
      if (!twin) {
        throw new AppError('not_found', 404, {
          detail: 'translation_not_found',
        });
      }
      await copyGuideState(t, {
        projectId,
        fromGuideId: active.id,
        toGuideId: twin.id,
        now,
      });
      await t
        .update(projects)
        .set({ activeGuideId: twin.id, updatedAt: now })
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
      return {
        status: 'switched',
        guideId: twin.id,
        projectId,
        version: twin.version,
        locale: twin.locale,
        untranslatedPaths: getUntranslatedPaths(
          isRecord(twin.checks) ? twin.checks : {},
        ),
        guide: toGuideView(twin),
        previousGuideId: active.id,
      } satisfies TranslateGuideResult;
    }),
  );
}
