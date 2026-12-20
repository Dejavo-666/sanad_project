// Reading a measurement as written ("2.5", "10-12", "٢٫٥ bar"); pure, usable in
// both browser and server.
import { normalizeNumericText, parseNumber } from './hydraulics/units';
import { findUnit } from './unit-defs';

export type ParsedValue =
  | { kind: 'single'; text: string; value: number }
  | { kind: 'range'; first: string; second: string; firstValue: number; secondValue: number; separator: string };

export function parseSingleNumber(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) {
    return null;
  }
  // parseNumber handles Arabic-Indic and Persian digits, decimal commas and
  // Arabic decimal separators through normalizeNumericText.
  const normalized = normalizeNumericText(cleaned);
  if (/^-?\d+(?:[.,]\d+)?$/.test(normalized)) {
    return parseNumber(normalized);
  }
  return null;
}

export function parseValue(raw: string): ParsedValue | null {
  const text = raw.trim();
  if (!text) {
    return null;
  }
  const rangeMatch =
    /^(.+?)\s*(–|—|−|-|\bto\b|(?<![\p{L}])إلى(?![\p{L}]))\s*(.+)$/iu.exec(
      text,
    );
  if (rangeMatch) {
    const first = (rangeMatch[1] ?? '').trim();
    const separator = (rangeMatch[2] ?? '–').trim();
    const second = (rangeMatch[3] ?? '').trim();
    const firstValue = parseSingleNumber(first);
    const secondValue = parseSingleNumber(second);
    if (firstValue !== null && secondValue !== null) {
      return {
        kind: 'range',
        first,
        second,
        firstValue,
        secondValue,
        separator: separator.toLowerCase() === 'to' ? '–' : separator,
      };
    }
  }
  const value = parseSingleNumber(text);
  if (value === null) {
    return null;
  }
  return { kind: 'single', text, value };
}

export function splitValueAndUnit(
  value: string | number,
  unit: string | null | undefined,
): { valueText: string; unitText: string; original: string; unitWasSeparate: boolean } {
  const rawValue = typeof value === 'number' ? String(value) : String(value ?? '').trim();
  const rawUnit = typeof unit === 'string' ? unit.trim() : '';
  if (rawUnit.length > 0) {
    return {
      valueText: rawValue,
      unitText: rawUnit,
      original: `${rawValue} ${rawUnit}`,
      unitWasSeparate: true,
    };
  }
  for (let index = rawValue.length - 1; index > 0; index -= 1) {
    const candidateValue = rawValue.slice(0, index).trim();
    const candidateUnit = rawValue.slice(index).trim();
    if (!candidateValue || !candidateUnit) {
      continue;
    }
    if (findUnit(candidateUnit) && parseValue(candidateValue)) {
      return {
        valueText: candidateValue,
        unitText: candidateUnit,
        original: rawValue,
        unitWasSeparate: false,
      };
    }
  }
  return {
    valueText: rawValue,
    unitText: '',
    original: rawValue,
    unitWasSeparate: false,
  };
}
