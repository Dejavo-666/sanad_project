import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { organizationMembers, organizations, userProfiles } from '@/db/schema';
import { logEvent } from '@/server/log';
import { getPlanEntry, getPlanLimits } from './limits';
import {
  PLAN_IDS,
  PLAN_LIMIT_KEYS,
  type Entitlements,
  type PlanId,
  type PlanLimits,
} from './types';

type GlobalWithPlanState = typeof globalThis & {
  __sanadActiveTestDb__?: Db | null;
  __sanadUnknownPlansLogged__?: Set<string>;
};

export function resolveDefaultDb(): Promise<Db> | Db {
  const store = globalThis as GlobalWithPlanState;
  if (store.__sanadActiveTestDb__) {
    return store.__sanadActiveTestDb__;
  }
  return getDb();
}

function unknownPlansLogged(): Set<string> {
  const store = globalThis as GlobalWithPlanState;
  if (!store.__sanadUnknownPlansLogged__) {
    store.__sanadUnknownPlansLogged__ = new Set<string>();
  }
  return store.__sanadUnknownPlansLogged__;
}

export function normalizePlanId(
  raw: string | null | undefined,
  logUnknown: boolean = true,
): PlanId {
  const candidate = typeof raw === 'string' ? raw.trim() : '';
  if (candidate && (PLAN_IDS as readonly string[]).includes(candidate)) {
    return candidate as PlanId;
  }
  if (candidate && logUnknown) {
    const logged = unknownPlansLogged();
    if (!logged.has(candidate)) {
      logged.add(candidate);
      logEvent('warn', 'plans.unknown_plan', { planId: candidate });
    }
  }
  return 'free';
}

function higherLimits(own: PlanLimits, group: PlanLimits): {
  limits: PlanLimits;
  usedGroup: boolean;
} {
  const limits = {} as PlanLimits;
  let usedGroup = false;
  for (const key of PLAN_LIMIT_KEYS) {
    if (group[key] > own[key]) {
      limits[key] = group[key];
      usedGroup = true;
    } else {
      limits[key] = own[key];
    }
  }
  return { limits, usedGroup };
}

export type PlanServiceOptions = { db?: Db };

function normalizePlanOptions(
  optionsInput?: PlanServiceOptions | Db | null,
): PlanServiceOptions {
  if (
    optionsInput &&
    typeof optionsInput === 'object' &&
    'select' in optionsInput &&
    typeof (optionsInput as { select?: unknown }).select === 'function'
  ) {
    return { db: optionsInput as Db };
  }
  return optionsInput ?? {};
}

export async function getEntitlements(
  userId: string,
  optionsInput?: PlanServiceOptions | Db | null,
): Promise<Entitlements> {
  const options = normalizePlanOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());

  const [profile] = await db
    .select({ role: userProfiles.role, planId: userProfiles.planId })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  const ownPlanId = normalizePlanId(profile?.planId);
  const ownLimits = getPlanLimits(ownPlanId);
  if (profile?.role === 'admin') {
    return {
      planId: ownPlanId,
      source: 'own',
      limits: ownLimits,
      unlimited: true,
    };
  }

  const [membership] = await db
    .select({ organizationId: organizations.id, ownerId: organizations.ownerId })
    .from(organizationMembers)
    .innerJoin(organizations, eq(organizationMembers.organizationId, organizations.id))
    .where(eq(organizationMembers.userId, userId))
    .limit(1);

  if (membership) {
    const [ownerProfile] = await db
      .select({ planId: userProfiles.planId })
      .from(userProfiles)
      .where(eq(userProfiles.userId, membership.ownerId))
      .limit(1);
    const groupPlanId = normalizePlanId(ownerProfile?.planId);
    const groupPlan = getPlanEntry(groupPlanId);
    if (groupPlan && groupPlan.limits.members > 0) {
      const members = await db
        .select({ userId: organizationMembers.userId })
        .from(organizationMembers)
        .where(eq(organizationMembers.organizationId, membership.organizationId))
        .orderBy(asc(organizationMembers.joinedAt), asc(organizationMembers.userId));
      const index = members.findIndex((member) => member.userId === userId);
      if (index >= 0 && index < groupPlan.limits.members) {
        const chosen = higherLimits(ownLimits, groupPlan.limits);
        if (chosen.usedGroup) {
          return {
            planId: groupPlanId,
            source: 'group',
            organizationId: membership.organizationId,
            limits: chosen.limits,
            unlimited: false,
          };
        }
      }
    }
  }

  return {
    planId: ownPlanId,
    source: 'own',
    limits: ownLimits,
    unlimited: false,
  };
}

export async function getOwnPlanId(userId: string, db: Db): Promise<PlanId> {
  const [profile] = await db
    .select({ planId: userProfiles.planId })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return normalizePlanId(profile?.planId);
}

export async function getUserCountry(userId: string, db: Db): Promise<string | null> {
  const [profile] = await db
    .select({ country: userProfiles.country })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return profile?.country ?? null;
}
