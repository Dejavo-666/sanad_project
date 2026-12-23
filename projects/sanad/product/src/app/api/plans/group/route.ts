import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createGroup,
  deleteGroup,
  getGroupPageData,
  renameGroup,
} from '@/modules/plans/groups';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const createSchema = z.object({ name: z.string().trim().min(1).max(80) }).strict();
const renameSchema = z.object({ name: z.string().trim().min(1).max(80) }).strict();

export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
  const group = await getGroupPageData(user.id);
  return NextResponse.json({ group });
});

export const POST = apiRoute(
  { auth: 'user', body: createSchema },
  async ({ user, body }) => {
    const group = await createGroup(user.id, { name: body.name });
    return NextResponse.json({ group }, { status: 201 });
  },
);

export const PATCH = apiRoute(
  { auth: 'user', body: renameSchema },
  async ({ user, body }) => {
    const group = await renameGroup(user.id, { name: body.name });
    return NextResponse.json({ group });
  },
);

export const DELETE = apiRoute({ auth: 'user' }, async ({ user }) => {
  const result = await deleteGroup(user.id);
  return NextResponse.json(result);
});
