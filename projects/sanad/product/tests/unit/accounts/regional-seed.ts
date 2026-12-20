import crypto from 'node:crypto';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  getSupplierAddRateLimitKey,
  getSupplierSearchRateLimitKey,
  getTranslateGuideRateLimitKey,
  SUPPLIER_ADD_RATE_LIMIT,
  SUPPLIER_ADD_RATE_WINDOW_SECONDS,
  SUPPLIER_SEARCH_RATE_LIMIT,
  SUPPLIER_SEARCH_RATE_WINDOW_SECONDS,
  translateRateLimit,
} from '@/modules/regions/service';
import { rateLimit } from '@/server/rate-limit';

// Seeds one row of every kind of regional data a person makes (a shop they added, a
// price note, a shop search and a report), plus their three regional rate-limit rows,
// for the account-deletion test. Returns the hashed rate-limit keys, lower-cased.
export async function seedRegionalUserData(
  db: Db,
  userId: string,
): Promise<string[]> {
  await db.insert(schema.suppliers).values({
    id: crypto.randomUUID(),
    country: 'JO',
    city: 'Amman',
    name: 'Shop added by deleted user',
    categories: ['plumbing'],
    addedBy: userId,
  });
  await db.insert(schema.priceNotes).values({
    id: crypto.randomUUID(),
    userId,
    country: 'JO',
    item: 'Tap cartridge',
    amount: 4500,
    currency: 'JOD',
    source: 'Local shop',
  });
  await db.insert(schema.supplierSearches).values({
    id: crypto.randomUUID(),
    userId,
    country: 'JO',
    city: 'Amman',
    item: 'Tap cartridge',
    query: 'tap cartridge shop Amman',
    answer: { text: 'Search answer for deleted user' },
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });
  await db.insert(schema.regionReports).values({
    id: crypto.randomUUID(),
    userId,
    country: 'JO',
    statementKey: 'electricity',
    message: 'Report written by deleted user',
  });
  const limits: Array<[string, number, number]> = [
    [
      getSupplierAddRateLimitKey(userId),
      SUPPLIER_ADD_RATE_LIMIT,
      SUPPLIER_ADD_RATE_WINDOW_SECONDS,
    ],
    [
      getSupplierSearchRateLimitKey(userId),
      SUPPLIER_SEARCH_RATE_LIMIT,
      SUPPLIER_SEARCH_RATE_WINDOW_SECONDS,
    ],
    [
      getTranslateGuideRateLimitKey(userId),
      translateRateLimit.limit,
      translateRateLimit.windowSeconds,
    ],
  ];
  for (const [key, limit, windowSeconds] of limits) {
    await rateLimit(key, limit, windowSeconds, { db });
  }
  return limits.map(([key]) => key.toLowerCase());
}
