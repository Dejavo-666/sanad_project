import 'server-only';
import { and, eq, isNull } from 'drizzle-orm';
import {
  achievements,
  user,
  type LocaleCode,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  isValidPublicCodeFormat,
  normalizePublicCode,
} from './rules';
import { skillStatement } from './skills-copy';
import {
  buildAchievementViews,
  getAchievementsForUser,
} from './achievement-views';
import {
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import type {
  AchievementView,
  AchievementVisibilityInput,
  LearningRecordView,
  PublicCertificateView,
} from './types';

type AchievementRow = typeof achievements.$inferSelect;

type CertificateKindKey =
  | 'course_finished'
  | 'course_tested_out'
  | 'skill'
  | 'practical'
  | 'lesson'
  | 'certificate';

function kindKeyForView(view: AchievementView): CertificateKindKey {
  if (view.kind === 'course') {
    return view.courseStatus === 'tested_out'
      ? 'course_tested_out'
      : 'course_finished';
  }
  if (view.kind === 'skill') return 'skill';
  if (view.kind === 'practical') return 'practical';
  if (view.kind === 'lesson') return 'lesson';
  return 'certificate';
}

export async function setAchievementVisibility(
  userId: string,
  input: AchievementVisibilityInput,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<AchievementView> {
  const db = await resolveSkillsDb(dbOrOptions);
  const nextPublic = input.public ?? input.isPublic;
  if (typeof nextPublic !== 'boolean') {
    throw new AppError('bad_request', 400, { reason: 'missing_public_flag' });
  }
  const id = input.id?.trim();
  const normalizedCode = input.code ? normalizePublicCode(input.code) : '';

  let row: AchievementRow | undefined;
  if (id) {
    const [found] = await db
      .select()
      .from(achievements)
      .where(and(eq(achievements.id, id), eq(achievements.userId, userId)))
      .limit(1);
    row = found;
  } else if (normalizedCode) {
    const [found] = await db
      .select()
      .from(achievements)
      .where(
        and(
          eq(achievements.publicCode, normalizedCode),
          eq(achievements.userId, userId),
        ),
      )
      .limit(1);
    row = found;
  } else {
    throw new AppError('bad_request', 400, {
      reason: 'achievement_not_specified',
    });
  }

  if (!row) {
    throw new AppError('not_found', 404);
  }
  const [updated] = await db
    .update(achievements)
    .set({ public: nextPublic })
    .where(and(eq(achievements.id, row.id), eq(achievements.userId, userId)))
    .returning();
  if (!updated) throw new AppError('not_found', 404);
  const [view] = await buildAchievementViews(db, [updated]);
  if (!view) throw new AppError('internal', 500);
  return view;
}

async function holderNameForUser(db: Awaited<ReturnType<typeof resolveSkillsDb>>, userId: string): Promise<string> {
  const [row] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  return row.name;
}

function earnedDateFromView(view: AchievementView): string {
  return typeof view.data.earnedAt === 'string' && view.data.earnedAt.length > 0
    ? view.data.earnedAt
    : view.createdAt;
}

function toPublicCertificateView(
  view: AchievementView,
  holderName: string,
  locale: LocaleCode,
): PublicCertificateView {
  return {
    id: view.id,
    code: view.publicCode ?? '',
    codeFormatted: view.publicCodeFormatted ?? '',
    kind: view.kind,
    kindKey: kindKeyForView(view),
    title: view.title[locale],
    titleLocalized: view.title,
    holderName,
    date: earnedDateFromView(view),
    reviewerCount: view.reviewerCount,
    statement: skillStatement(locale),
    public: view.public,
    revokedAt: view.revokedAt,
  };
}

export async function lookupPublicCertificate(
  rawCode: string,
  locale: LocaleCode = 'en',
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PublicCertificateView | null> {
  const db = await resolveSkillsDb(dbOrOptions);
  if (!isValidPublicCodeFormat(rawCode)) return null;
  const normalized = normalizePublicCode(rawCode);
  const [row] = await db
    .select({
      achievement: achievements,
      holderName: user.name,
    })
    .from(achievements)
    .innerJoin(user, eq(achievements.userId, user.id))
    .where(
      and(
        eq(achievements.publicCode, normalized),
        eq(achievements.public, true),
        isNull(achievements.revokedAt),
      ),
    )
    .limit(1);
  if (!row) return null;
  const [view] = await buildAchievementViews(db, [row.achievement]);
  if (!view) return null;
  return toPublicCertificateView(view, row.holderName, locale);
}

export const getPublicCertificate = lookupPublicCertificate;

export async function getOwnedCertificateByCode(
  userId: string,
  rawCode: string,
  locale: LocaleCode = 'en',
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PublicCertificateView | null> {
  const db = await resolveSkillsDb(dbOrOptions);
  if (!isValidPublicCodeFormat(rawCode)) return null;
  const normalized = normalizePublicCode(rawCode);
  const [row] = await db
    .select()
    .from(achievements)
    .where(
      and(
        eq(achievements.publicCode, normalized),
        eq(achievements.userId, userId),
      ),
    )
    .limit(1);
  if (!row) return null;
  const holderName = await holderNameForUser(db, userId);
  const [view] = await buildAchievementViews(db, [row]);
  if (!view) return null;
  return toPublicCertificateView(view, holderName, locale);
}

export async function getLearningRecord(
  userId: string,
  locale: LocaleCode = 'en',
  dbOrOptions?: DbOrSkillsOptions,
): Promise<LearningRecordView> {
  const db = await resolveSkillsDb(dbOrOptions);
  const holderName = await holderNameForUser(db, userId);
  const all = await getAchievementsForUser(userId, { db });
  return {
    holderName,
    achievements: all,
    modulesFinished: all.filter(
      (entry) =>
        entry.kind === 'course' &&
        entry.courseStatus === 'finished' &&
        entry.revokedAt === null,
    ),
    modulesTestedOut: all.filter(
      (entry) =>
        entry.kind === 'course' &&
        entry.courseStatus === 'tested_out' &&
        entry.revokedAt === null,
    ),
    levelsDone: all.filter(
      (entry) => entry.kind === 'skill' && entry.revokedAt === null,
    ),
    practicalsApproved: all.filter(
      (entry) => entry.kind === 'practical' && entry.revokedAt === null,
    ),
    practicalsWithdrawn: all.filter(
      (entry) => entry.kind === 'practical' && entry.revokedAt !== null,
    ),
    statement: skillStatement(locale),
  };
}
