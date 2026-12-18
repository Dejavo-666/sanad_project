import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getLatestSupplierSearch,
  startSupplierSearch,
} from '@/modules/regions/service';
import { supplierSearchInputSchema } from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

const supplierSearchQuerySchema = z
  .object({
    country: z.string().trim().max(2).optional(),
    city: z.string().trim().max(100).optional(),
    item: z.string().trim().max(200).optional(),
  })
  .strict();

export const GET = apiRoute(
  { auth: 'user', query: supplierSearchQuerySchema },
  async ({ user, query }) => {
    const search = await getLatestSupplierSearch(user.id, query);
    return { search };
  },
);

export const POST = apiRoute(
  { auth: 'user', body: supplierSearchInputSchema },
  async ({ user, body }) => {
    const result = await startSupplierSearch(user.id, body);
    return NextResponse.json(result, { status: 202 });
  },
);
