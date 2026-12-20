import 'server-only';
import crypto from 'node:crypto';
import { desc, eq, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { priceNotes } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { normalizeDigits, normalizeForComparison } from '@/modules/claims/numbers';
import { getCurrencyByCode } from '@/modules/accounts/types';
import { priceNoteInputSchema, type PriceNoteView } from './types';
import {
  loadProfileCountryAndCurrency,
  normalizeCountryCode,
  normalizeOptions,
  parseOrBadRequest,
  toPriceView,
  type RegionalServiceOptions,
} from './data-shared';

// Price notes: listing them and adding one (waits for an admin's approval).

export type PriceNoteFilters = {
  country?: string | null;
  item?: string | null;
};

export async function listPriceNotes(
  userId: string,
  filters: PriceNoteFilters = {},
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<PriceNoteView[]> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(filters.country) ?? profile.country ?? null;
  const rows = await db
    .select()
    .from(priceNotes)
    .where(
      or(
        eq(priceNotes.userId, userId),
        eq(priceNotes.status, 'approved'),
      ),
    )
    .orderBy(desc(priceNotes.notedOn), desc(priceNotes.createdAt), desc(priceNotes.id));
  const itemFilter = filters.item ? normalizeForComparison(filters.item) : '';
  return rows
    .filter((row) => (country ? row.country.toUpperCase() === country : true))
    .filter((row) => {
      if (!itemFilter) {
        return true;
      }
      return normalizeForComparison(row.item) === itemFilter;
    })
    .filter(
      (row) => row.userId === userId || row.status === 'approved',
    )
    .map((row) => toPriceView(row, userId));
}

export function amountStringToMinor(
  amount: string | number,
  currency: string,
): number {
  const currencyInfo = getCurrencyByCode(currency);
  if (!currencyInfo) {
    throw new AppError('bad_request', 400, {
      field: 'currency',
      reason: 'invalid_currency',
    });
  }
  const minorUnits = currencyInfo.minorUnits;
  let text =
    typeof amount === 'number'
      ? Number.isFinite(amount)
        ? String(amount)
        : ''
      : normalizeDigits(String(amount)).normalize('NFKC').trim();
  text = text.replace(/\u066b/g, '.').replace(/\u066c/g, ',');
  if (text.startsWith('+')) {
    text = text.slice(1);
  }
  if (!text || text.startsWith('-')) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'invalid_amount',
    });
  }
  if (text.includes(',')) {
    if (text.includes('.')) {
      text = text.replace(/,/g, '');
    } else {
      const parts = text.split(',');
      const allThousands =
        parts[0] !== undefined &&
        parts[0].length >= 1 &&
        !parts[0].startsWith('0') &&
        parts.slice(1).every((part) => part.length === 3);
      if (allThousands) {
        text = parts.join('');
      } else if (parts.length === 2) {
        text = `${parts[0]}.${parts[1]}`;
      } else {
        throw new AppError('bad_request', 400, {
          field: 'amount',
          reason: 'invalid_amount',
        });
      }
    }
  }
  if (!/^\d+(?:\.\d+)?$/.test(text)) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'invalid_amount',
    });
  }
  const [whole = '0', fraction = ''] = text.split('.');
  if (fraction.length > minorUnits) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'too_many_decimals',
    });
  }
  const digits = BigInt(10) ** BigInt(minorUnits);
  const fractionPadded = fraction.padEnd(minorUnits, '0');
  const minor =
    BigInt(whole) * digits + (fractionPadded.length > 0 ? BigInt(fractionPadded) : 0n);
  if (minor <= 0n) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'amount_must_be_positive',
    });
  }
  if (minor > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new AppError('bad_request', 400, {
      field: 'amount',
      reason: 'amount_too_large',
    });
  }
  return Number(minor);
}

function parseNotedOn(raw: string | undefined, fallback: Date): Date {
  if (!raw || raw.trim().length === 0) {
    return fallback;
  }
  const value = raw.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      throw new AppError('bad_request', 400, {
        field: 'notedOn',
        reason: 'invalid_date',
      });
    }
    return date;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('bad_request', 400, {
      field: 'notedOn',
      reason: 'invalid_date',
    });
  }
  return parsed;
}

export async function addPriceNote(
  userId: string,
  input: unknown,
  optionsInput: RegionalServiceOptions | Db = {},
): Promise<PriceNoteView> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const parsed = parseOrBadRequest(priceNoteInputSchema, input);
  const profile = await loadProfileCountryAndCurrency(db, userId);
  const country =
    normalizeCountryCode(parsed.country) ?? profile.country ?? null;
  if (!country) {
    throw new AppError('bad_request', 400, {
      field: 'country',
      reason: 'country_required',
    });
  }
  const currency = parsed.currency.trim().toUpperCase();
  const amount = amountStringToMinor(parsed.amount, currency);
  const notedOn = parseNotedOn(parsed.notedOn, now);
  const shop = (parsed.shop ?? parsed.source ?? '').trim() || null;
  const [inserted] = await db
    .insert(priceNotes)
    .values({
      id: crypto.randomUUID(),
      userId,
      country,
      item: parsed.item.trim(),
      amount,
      currency,
      source: shop,
      status: 'pending',
      notedOn,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }
  return toPriceView(inserted, userId);
}
