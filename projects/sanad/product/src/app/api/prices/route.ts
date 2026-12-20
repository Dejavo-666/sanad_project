import { NextResponse } from 'next/server';
import { addPriceNote, listPriceNotes } from '@/modules/regions/service';
import { priceListQuerySchema, priceNoteInputSchema } from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

export const GET = apiRoute(
  { auth: 'user', query: priceListQuerySchema },
  async ({ user, query }) => {
    const priceNotes = await listPriceNotes(user.id, query);
    return { priceNotes, prices: priceNotes };
  },
);

export const POST = apiRoute(
  { auth: 'user', body: priceNoteInputSchema },
  async ({ user, body }) => {
    const priceNote = await addPriceNote(user.id, body);
    return NextResponse.json(
      { priceNote, note: priceNote, ...priceNote },
      { status: 201 },
    );
  },
);
