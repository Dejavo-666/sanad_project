// Pure helper for reading the confirmed product from an identification result.
export type ConfirmedProductFields = {
  manufacturer: string | null;
  model: string | null;
  itemType: string | null;
};

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function extractProductFromResult(
  raw: unknown,
): ConfirmedProductFields {
  const result = record(raw);
  if (!result) {
    return { manufacturer: null, model: null, itemType: null };
  }
  let manufacturer: string | null = null;
  let model: string | null = null;
  const attributes = Array.isArray(result.attributes) ? result.attributes : [];
  for (const item of attributes) {
    const attribute = record(item);
    if (!attribute) continue;
    const key = text(attribute.key);
    const value = text(attribute.value);
    if (!value) continue;
    if (key === 'manufacturer' || key === 'brand') {
      manufacturer = manufacturer ?? value;
    } else if (key === 'model') {
      model = model ?? value;
    }
  }
  return {
    manufacturer,
    model,
    itemType: text(result.itemType),
  };
}
