import type { DiagramSpec } from '@/lib/diagram-spec';
import type { LessonContent, Picture } from './types';

export function hasDimension(spec: DiagramSpec): boolean {
  return spec.type === 'dimension' || (spec.type === 'compare' && (hasDimension(spec.right) || hasDimension(spec.wrong)));
}

const pictureInvisibleCharacters = /[\p{Cf}\u00AD]+/gu;

function pictureTokens(text: string): string[] {
  return text
    .normalize('NFKC')
    .replace(pictureInvisibleCharacters, '')
    .toLocaleLowerCase()
    .replace(/[\u0640\p{M}]+/gu, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) =>
      word
        .replace(/ة/g, 'ه')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي'),
    );
}

// Pronoun suffixes, the accusative alif and the dual endings (ان / ين).
const picturePronounSuffixes = new Set([
  'هما', 'ه', 'ها', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا', 'ان', 'ين',
]);

function arabicPictureWordMatches(word: string, expected: string): boolean {
  const matchesCore = (candidate: string): boolean => {
    if (candidate === expected) return true;
    // رقمي in a picture brief means "digital", not "my number".
    if (expected === 'رقم' && candidate === 'رقمي') return false;
    if (candidate.length > expected.length && candidate.startsWith(expected)) {
      return picturePronounSuffixes.has(candidate.slice(expected.length));
    }
    // A taa marbuta (normalized to haa) becomes taa before a pronoun suffix:
    // علامة + ها -> علامتها.
    if (expected.endsWith('ه')) {
      const taaStem = `${expected.slice(0, -1)}ت`;
      if (candidate.length > taaStem.length && candidate.startsWith(taaStem)) {
        return picturePronounSuffixes.has(candidate.slice(taaStem.length));
      }
    }
    return false;
  };
  if (matchesCore(word)) return true;
  let candidate = word;
  for (let count = 0; count < 4; count += 1) {
    const prefix = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'].find(
      (item) => candidate.startsWith(item) && candidate.length - item.length >= expected.length,
    );
    if (!prefix) break;
    candidate = candidate.slice(prefix.length);
    if (matchesCore(candidate)) return true;
  }
  return false;
}

export function containsForbiddenPictureWord(text: string): string | null {
  const englishText = text
    .normalize('NFKC')
    .replace(pictureInvisibleCharacters, '')
    .replace(/\p{M}+/gu, '')
    .toLocaleLowerCase();
  const englishWords = ['text', 'label', 'logo', 'brand', 'number'];
  for (const word of englishWords) {
    if (new RegExp(`(?<![a-z0-9])${word}(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])`, 'i').test(englishText)) {
      return word;
    }
  }
  const arabicWords = [
    'نص',
    'نصا',
    'نصوص',
    'شعار',
    'شعارا',
    'شعارات',
    'علامة تجارية',
    'علامات تجارية',
    'رقم',
    'رقما',
    'أرقام',
    'ارقام',
    'أرقاما',
    'ارقاما',
  ];
  const textWords = pictureTokens(text);
  for (const word of arabicWords) {
    const expectedWords = pictureTokens(word);
    if (expectedWords.length === 0) continue;
    const matched = textWords.some((_, start) =>
      expectedWords.every((expected, offset) => {
        const candidate = textWords[start + offset];
        return candidate !== undefined && arabicPictureWordMatches(candidate, expected);
      }),
    );
    if (matched) {
      return word;
    }
  }
  return null;
}

export function collectLessonPictureEntries(content: LessonContent): Array<{
  picture: Picture;
  path: string;
  caption?: string;
  blockIndex: number;
}> {
  const entries: Array<{
    picture: Picture;
    path: string;
    caption?: string;
    blockIndex: number;
  }> = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      entries.push({
        picture: block.picture,
        path: `blocks[${blockIndex}].picture`,
        caption: block.caption,
        blockIndex,
      });
    } else if (block.type === 'steps' || block.type === 'order') {
      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
        entries.push({
          picture: stepPicture.picture,
          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
          blockIndex,
        });
      });
    }
  });
  return entries;
}

/** Length in Unicode characters (code points), so an emoji counts once. */
export function pictureTextLength(text: string): number {
  return Array.from(text.trim()).length;
}

export function pictureStepKey(block: Extract<LessonContent['blocks'][number], { type: 'steps' | 'order' }>): string {
  return (block.pictures ?? [])
    .map((stepPicture) => stepPicture.step)
    .sort((a, b) => a - b)
    .join(',');
}
