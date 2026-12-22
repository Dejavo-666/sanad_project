import { NextResponse } from 'next/server';
import { z } from 'zod';
import { setUserPlan } from '@/modules/admin/users';
import { loadPlanTexts, loadPlansConfig } from '@/modules/plans/limits';
import { PLAN_IDS } from '@/modules/plans/types';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const assignmentSchema = z
  .object({
    userId: z.string().trim().min(1).max(200),
    planId: z.enum(PLAN_IDS),
  })
  .strict();

export const GET = apiRoute({ auth: 'admin' }, async () => {
  const config = loadPlansConfig();
  const en = loadPlanTexts('en');
  const ar = loadPlanTexts('ar');
  const plans = [...config.plans]
    .sort((a, b) => a.sort - b.sort)
    .map((plan) => ({
      id: plan.id,
      sort: plan.sort,
      price: plan.price,
      limits: plan.limits,
      texts: { en: en.plans[plan.id], ar: ar.plans[plan.id] },
    }));
  return NextResponse.json({ plans });
});

export const POST = apiRoute(
  { auth: 'admin', body: assignmentSchema },
  async ({ user, body }) => {
    const result = await setUserPlan(user.id, body.userId, body.planId);
    return NextResponse.json(result);
  },
);

export const PATCH = POST;
