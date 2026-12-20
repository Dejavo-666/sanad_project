// Pure photo-search query text helper; intentionally omits 'server-only'.
import type { PhotoUnderstanding } from './types';

export function buildPhotoQueryText(understanding: PhotoUnderstanding): string {
  const parts = [
    ...understanding.codes,
    ...understanding.words.en,
    ...understanding.words.ar,
  ]
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return Array.from(new Set(parts)).join(' ').slice(0, 600);
}
