// Matching a guide's materials with price notes, and the total of the prices found.
// Pure; usable in both browser and server.
import { normalizeForComparison } from '@/modules/claims/numbers';
import type { GuideMaterial } from '@/modules/guides/types';
import type { PriceNoteView } from './types';

function noteSortTime(note: PriceNoteView): number {
  const noted = Date.parse(note.notedOn);
  if (Number.isFinite(noted)) return noted;
  const created = Date.parse(note.createdAt);
  return Number.isFinite(created) ? created : 0;
}

export function isOwnPriceNote(
  note: PriceNoteView,
  currentUserId?: string,
): boolean {
  if (note.isOwn) return true;
  const raw = note as PriceNoteView & { userId?: string };
  return Boolean(currentUserId && raw.userId === currentUserId);
}

export function findMaterialPriceNote(
  material: Pick<GuideMaterial, 'key' | 'name'>,
  priceNotes: readonly PriceNoteView[],
  options: {
    currentUserId?: string;
    twinMaterialNames?: Record<string, string>;
  } = {},
): PriceNoteView | null {
  const names = new Set<string>([normalizeForComparison(material.name)]);
  const twinName = options.twinMaterialNames?.[material.key];
  if (twinName) {
    names.add(normalizeForComparison(twinName));
  }
  const matching = [...priceNotes]
    .filter((note) => names.has(normalizeForComparison(note.item)))
    .sort((a, b) => noteSortTime(b) - noteSortTime(a));
  const own = matching.find((note) =>
    isOwnPriceNote(note, options.currentUserId),
  );
  if (own) {
    return own;
  }
  return matching.find((note) => note.status === 'approved') ?? null;
}

export type MaterialPriceSummary = {
  matchedPrices: Array<{ material: GuideMaterial; note: PriceNoteView | null }>;
  totalMinor: number;
  totalCurrency: string;
  missingPriceCount: number;
  otherCurrencyCount: number;
};

// Only notes for the person's country count; the total adds the prices in one
// currency (the person's, else the first note's) as noted, without the quantity.
export function summarizeMaterialPrices(
  materials: readonly GuideMaterial[],
  priceNotes: readonly PriceNoteView[],
  options: {
    currentUserId?: string;
    twinMaterialNames?: Record<string, string>;
    userCountry?: string | null;
    userCurrency?: string;
  },
): MaterialPriceSummary {
  const { currentUserId, twinMaterialNames, userCountry, userCurrency } =
    options;
  const visiblePriceNotes = userCountry
    ? priceNotes.filter(
        (note) =>
          !note.country ||
          note.country.trim().toUpperCase() ===
            userCountry.trim().toUpperCase(),
      )
    : priceNotes;
  const matchedPrices = materials.map((material) => ({
    material,
    note: findMaterialPriceNote(material, visiblePriceNotes, {
      currentUserId,
      twinMaterialNames,
    }),
  }));
  const matchedNotes = matchedPrices
    .map((entry) => entry.note)
    .filter((note): note is PriceNoteView => Boolean(note));
  const totalCurrency =
    userCurrency?.trim().toUpperCase() ||
    matchedNotes[0]?.currency.toUpperCase() ||
    'USD';
  const notesInCurrency = matchedNotes.filter(
    (note) => note.currency.toUpperCase() === totalCurrency,
  );
  const totalMinor = notesInCurrency.reduce(
    (sum, note) => sum + (note.amountMinor ?? note.amount),
    0,
  );
  const missingPriceCount = matchedPrices.filter((entry) => !entry.note).length;
  const otherCurrencyCount = matchedNotes.length - notesInCurrency.length;  return {
    matchedPrices,
    totalMinor,
    totalCurrency,
    missingPriceCount,
    otherCurrencyCount,
  };
}
