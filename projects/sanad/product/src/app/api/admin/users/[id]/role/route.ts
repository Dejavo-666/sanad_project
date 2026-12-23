import { NextResponse } from 'next/server';
import { z } from 'zod';
import { setUserRole } from '@/modules/admin/users';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({ role: z.enum(['user', 'reviewer', 'admin']) }).strict();

export const POST = apiRoute(
  { auth: 'admin', body: bodySchema },
  async ({ user, body, params }) => {
    const result = await setUserRole(user.id, params.id ?? '', body.role);
    return NextResponse.json(result);
  },
);
