import { INVISIBLE_MARKS_RE, normalizeSafetyText } from '@/modules/safety/rules';
import {
  AFTER_APOSTROPHE,
  JOINING_WORDS,
  WHOLE_WORDS,
  WORD_PARTS_AFTER,
  WORD_PARTS_BEFORE,
} from './hidden-spaces-words';

// Copied text can hold a character that is never seen where the space should
// be: "gas" + U+200B + "smell". normalizeSafetyText removes such characters,
// because they also sit inside words ("g" + U+00AD + "as"), and that would join
// the two words. This step runs first and decides for each word how to read it.

const ENDINGS = ['s', 'es', 'd', 'ed', 'ing'];
const ARABIC_PREFIXES = ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل'];
// An unknown piece this long is a word of its own. A shorter one counts as a
// word only beside an emergency word ("help" + "fire").
const MIN_UNKNOWN_LETTERS = 5;
const MAX_WORD_LETTERS = 30;

const CHUNK_RE = /[\p{L}\p{M}\p{N}\p{Cf}\p{Default_Ignorable_Code_Point}]+/gu;

// "alarm" is an emergency word, "known" any other word of the lists, "short" an
// unknown word that needs an emergency word beside it.
type Kind = 'alarm' | 'known' | 'long' | 'short';
type Step = { unknown: number; count: number; word: string; before: Step | null };
// The best reading up to a place, by what its last word lets follow.
type Best = Partial<Record<'alarm' | 'plain' | 'waiting', Step>>;

function wordsOf(phrases: readonly string[]): Set<string> {
  return new Set(
    phrases.flatMap((phrase) => normalizeSafetyText(phrase).match(/[\p{L}\p{N}]+/gu) ?? []),
  );
}

export function createHiddenSpaceReader(
  alarmPhrases: readonly string[],
  otherPhrases: readonly string[],
): (text: string) => string {
  const joining = wordsOf(JOINING_WORDS);
  const alarm = new Set(
    [...wordsOf(alarmPhrases)].filter((word) => word.length > 2 && !joining.has(word)),
  );
  const known = new Set([
    ...joining,
    ...wordsOf(alarmPhrases),
    ...wordsOf(otherPhrases),
    ...wordsOf(WHOLE_WORDS),
  ]);
  const partsAfter = wordsOf(WORD_PARTS_AFTER);
  const partsBefore = wordsOf(WORD_PARTS_BEFORE);

  function has(list: ReadonlySet<string>, word: string): boolean {
    return (
      list.has(word) ||
      ENDINGS.some((end) => word.endsWith(end) && list.has(word.slice(0, -end.length))) ||
      ARABIC_PREFIXES.some((start) => word.startsWith(start) && list.has(word.slice(start.length)))
    );
  }

  function kindOf(word: string): Kind {
    if (has(alarm, word)) {
      return 'alarm';
    }
    if (has(known, word)) {
      return 'known';
    }
    return word.length < MIN_UNKNOWN_LETTERS ? 'short' : 'long';
  }

  function add(best: Best, slot: keyof Best, word: string, unknown: number, before: Step | null) {
    const step: Step = {
      unknown: (before?.unknown ?? 0) + unknown,
      count: (before?.count ?? 0) + 1,
      word,
      before,
    };
    const current = best[slot];
    if (
      !current ||
      step.unknown < current.unknown ||
      (step.unknown === current.unknown && step.count < current.count)
    ) {
      best[slot] = step;
    }
  }

  function better(one: Step | undefined, two: Step | undefined): Step | undefined {
    if (!one || !two) {
      return one ?? two;
    }
    return two.unknown < one.unknown || (two.unknown === one.unknown && two.count < one.count)
      ? two
      : one;
  }

  // Of all ways to join neighbouring pieces, takes the one that leaves the
  // fewest letters in unknown words, and among those the fewest words.
  function readPieces(pieces: readonly string[]): string {
    const bests: Best[] = [{}];
    for (let end = 1; end <= pieces.length; end += 1) {
      const best: Best = {};
      let word = '';
      for (let start = end - 1; start >= 0; start -= 1) {
        word = pieces[start] + word;
        if (word.length > MAX_WORD_LETTERS && start < end - 1) {
          break;
        }
        const kind = kindOf(word);
        const from = bests[start] ?? {};
        const free = better(from.alarm, from.plain);
        if (kind === 'alarm') {
          const waiting = from.waiting;
          const last = waiting && !partsBefore.has(waiting.word) ? waiting : undefined;
          const before = better(free, last);
          if (before || start === 0) {
            add(best, 'alarm', word, 0, before ?? null);
          }
        } else if (kind !== 'short') {
          if (free || start === 0) {
            add(best, 'plain', word, kind === 'known' ? 0 : word.length, free ?? null);
          }
        } else if (word.length > 1 || /\d/.test(word)) {
          if (from.alarm && !partsAfter.has(word)) {
            add(best, 'plain', word, word.length, from.alarm);
          }
          if (free || start === 0) {
            add(best, 'waiting', word, word.length, free ?? null);
          }
        }
      }
      bests.push(best);
    }
    const last = bests[pieces.length] ?? {};
    const words: string[] = [];
    for (let step = better(last.alarm, last.plain) ?? null; step; step = step.before) {
      words.push(step.word);
    }
    return words.length > 0 ? words.reverse().join(' ') : pieces.join('');
  }

  return (text) =>
    text.replace(CHUNK_RE, (chunk, offset: number) => {
      if (chunk.search(INVISIBLE_MARKS_RE) < 0) {
        return chunk;
      }
      const pieces = chunk
        .split(INVISIBLE_MARKS_RE)
        .map((piece) => normalizeSafetyText(piece))
        .filter((piece) => piece.length > 0);
      if (pieces.length < 2) {
        return chunk;
      }
      // "There's" + mark + "gas": the "s" ends the word before the mark.
      const [first = '', ...rest] = pieces;
      // A quote mark that opens a word ("'smoke'") has no letter before it.
      const before = text.slice(Math.max(0, offset - 2), offset);
      if (/[\p{L}\p{Cf}]['’]$/u.test(before) && AFTER_APOSTROPHE.includes(first)) {
        return `${first} ${readPieces(rest)}`;
      }
      return readPieces(pieces);
    });
}
