// The materials shopping list: the text of the unticked materials, and copying it
// to the clipboard (with an older fallback for browsers without the clipboard API).
import type { FactView } from '@/modules/claims/types';
import { flattenTokens } from '../tokens';
import type { GuideMaterial } from '../types';

export type ShoppingListLabels = {
  empty: string;
  title: string;
  spec: string;
  compatibility: string;
  note: string;
  checkManual: string;
};

export function buildShoppingList(
  materials: readonly GuideMaterial[],
  checked: Record<string, boolean>,
  facts: readonly FactView[],
  labels: ShoppingListLabels,
): string {
  const unticked = materials.filter(
    (material) => checked[material.key] !== true,
  );
  if (unticked.length === 0) {
    return labels.empty;
  }
  const plain = (value: string) =>
    flattenTokens(value, facts, labels.checkManual);
  const lines = unticked.map((material) => {
    const quantity = [String(material.quantity ?? ''), material.unit]
      .map((value) => plain(value).trim())
      .filter((value) => value.length > 0)
      .join(' ');
    const parts = [plain(material.name)];
    if (quantity) {
      parts.push(quantity);
    }
    if (material.spec) {
      parts.push(`${labels.spec}: ${plain(material.spec)}`);
    }
    if (material.compatibility) {
      parts.push(`${labels.compatibility}: ${plain(material.compatibility)}`);
    }
    if (material.note) {
      parts.push(`${labels.note}: ${plain(material.note)}`);
    }
    return `- ${parts.join(' | ')}`;
  });
  return `${labels.title}:\n${lines.join('\n')}`;
}

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied =
      typeof document.execCommand === 'function'
        ? document.execCommand('copy')
        : false;
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

// Copies the text; false when neither the clipboard API nor the fallback works
// (the panel then shows its "could not copy" message).
export async function copyText(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    return fallbackCopy(text);
  } catch (error) {
    console.warn(
      'Clipboard write failed; trying the fallback copy.',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return fallbackCopy(text);
  }
}
