import { NextResponse } from 'next/server';
import { addSupplier, listSuppliers } from '@/modules/regions/service';
import {
  supplierInputSchema,
  supplierListQuerySchema,
} from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

export const GET = apiRoute(
  { auth: 'user', query: supplierListQuerySchema },
  async ({ user, query }) => {
    const suppliers = await listSuppliers(user.id, query);
    return { suppliers, items: suppliers };
  },
);

export const POST = apiRoute(
  { auth: 'user', body: supplierInputSchema },
  async ({ user, body }) => {
    const supplier = await addSupplier(user.id, body);
    return NextResponse.json(
      { supplier, ...supplier },
      { status: 201 },
    );
  },
);
