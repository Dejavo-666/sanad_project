// Pure banned-word lists for moderation quick rules.
import { normalizeSafetyText } from '@/modules/safety/rules';
import { textHasTrigger } from '@/modules/safety/word-match';

export const BANNED_WORDS_EN = [
  'idiot',
  'moron',
  'imbecile',
  'scumbag',
  'shut up',
  'you are pathetic',
] as const;

export const BANNED_WORDS_AR = [
  'يا غبي',
  'يا حمار',
  'يا كلب',
  'حقير',
  'اخرس',
  'أحمق',
] as const;

export const BANNED_WORDS: readonly string[] = [
  ...BANNED_WORDS_EN,
  ...BANNED_WORDS_AR,
];

const NORMALIZED_BANNED_WORDS: readonly { original: string; normalized: string }[] =
  BANNED_WORDS.map((word) => ({
    original: word,
    normalized: normalizeSafetyText(word),
  })).filter((entry) => entry.normalized.length > 0);

export function findBannedWords(input: string): string[] {
  const normalized = normalizeSafetyText(input);
  if (!normalized) {
    return [];
  }
  const found: string[] = [];
  for (const entry of NORMALIZED_BANNED_WORDS) {
    if (textHasTrigger(normalized, entry.normalized)) {
      found.push(entry.original);
    }
  }
  return found;
}
