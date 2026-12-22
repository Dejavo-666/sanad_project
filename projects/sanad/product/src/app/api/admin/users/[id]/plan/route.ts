import { NextResponse } from 'next/server';
import { z } from 'zod';
import { setUserPlan } from '@/modules/admin/users';
import { PLAN_IDS } from '@/modules/plans/types';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({ planId: z.enum(PLAN_IDS) }).strict();

export const POST = apiRoute(
  { auth: 'admin', body: bodySchema },
  async ({ user, body, params }) => {
    const result = await setUserPlan(user.id, params.id ?? '', body.planId);
    return NextResponse.json(result);
  },
);
