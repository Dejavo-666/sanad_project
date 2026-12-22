import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  addManufacturerDomain,
  listManufacturerDomains,
} from '@/modules/admin/domains';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const bodySchema = z
  .object({
    domain: z.string().trim().min(1).max(253),
    manufacturer: z.string().trim().min(2).max(120),
    note: z.string().trim().min(3).max(500),
  })
  .strict();

export const GET = apiRoute({ auth: 'admin' }, async () => {
  const domains = await listManufacturerDomains();
  return NextResponse.json({ domains });
});

export const POST = apiRoute(
  { auth: 'admin', body: bodySchema },
  async ({ user, body }) => {
    const added = await addManufacturerDomain(user.id, body);
    return NextResponse.json(added, { status: 201 });
  },
);
