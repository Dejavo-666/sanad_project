import { INVISIBLE_MARKS_RE, normalizeSafetyText } from '@/modules/safety/rules';

// Copied text can hold a character that is never seen where the space should
// be: "gas" + U+200B + "smell". normalizeSafetyText removes such characters,
// because they also sit inside words ("g" + U+00AD + "as"), and that would join
// the two words. This step runs first and decides for each word how to read it.

// Everyday words that stand next to the emergency words in a sentence.
const JOINING_WORDS = [
  ...['a', 'an', 'the', 'i', 'my', 'we', 'our', 'it', 'its', 'he', 'she', 'his'],
  ...['her', 'they', 'you', 'your', 'me', 'is', 'are', 'was', 'be', 'am', 'has'],
  ...['have', 'had', 'got', 'get', 'can', 'do', 'did', 'and', 'or', 'but', 'so'],
  ...['in', 'on', 'at', 'to', 'of', 'by', 'up', 'out', 'off', 'if', 'for', 'as'],
  ...['no', 'not', 'now', 'this', 'that', 'there', 'near', 'from', 'with', 'all'],
  ...['في', 'من', 'على', 'عن', 'مع', 'هل', 'ما', 'لا', 'يا', 'انا', 'هو', 'هي'],
  ...['عند', 'عندي', 'عنا', 'اني', 'ان', 'او', 'كل', 'قوي', 'قويه', 'جدا'],
];

// Longer words that begin or end with an emergency word. A line-break mark
// inside one of them must not cut the emergency word out of it.
const WHOLE_WORDS = [
  ...['gasket', 'gasoline', 'gaslight', 'gastight', 'odourless', 'odorless'],
  ...['fireplace', 'fireproof', 'firewood', 'firefighting', 'firefighter'],
  ...['smokeless', 'leakproof', 'burnout', 'floodlight', 'floodwater'],
  ...['electrician', 'electrically', 'electrostatic', 'acidic', 'acidity'],
  ...['faceplate', 'interface', 'surface', 'subsurface', 'skinning'],
  ...['eyeglasses', 'eyelid', 'eyelash', 'eyebrow', 'eggplant', 'asking'],
  ...['اسبوعين', 'ذراعين', 'نوعين', 'موضعين', 'ضلعين', 'مربعين'],
];

const ENDINGS = ['s', 'es', 'd', 'ed', 'ing'];
const ARABIC_PREFIXES = ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل'];
// A shorter unknown piece is taken for part of a word ("gas" + "tric"); a text
// with several marks is more likely a sentence, so there short words count too.
const MIN_UNKNOWN_LETTERS = { oneMark: 5, moreMarks: 3 };
const MAX_PIECES_IN_WORD = 24;

const CHUNK_RE = /[\p{L}\p{M}\p{N}\p{Cf}\p{Default_Ignorable_Code_Point}]+/gu;

type Reading = { unknown: number; words: string[] };

export function createHiddenSpaceReader(
  phrases: readonly string[],
): (text: string) => string {
  const known = new Set<string>();
  for (const phrase of [...phrases, ...JOINING_WORDS, ...WHOLE_WORDS]) {
    for (const word of normalizeSafetyText(phrase).match(/[\p{L}\p{N}]+/gu) ?? []) {
      known.add(word);
    }
  }

  function isKnown(word: string): boolean {
    return (
      known.has(word) ||
      ENDINGS.some((end) => word.endsWith(end) && known.has(word.slice(0, -end.length))) ||
      ARABIC_PREFIXES.some((start) => word.startsWith(start) && known.has(word.slice(start.length)))
    );
  }

  // Of all ways to join neighbouring pieces, takes the one that leaves the
  // fewest letters in unknown words, and among those the fewest words.
  function readChunk(chunk: string): string {
    const pieces = chunk
      .split(INVISIBLE_MARKS_RE)
      .map((piece) => normalizeSafetyText(piece))
      .filter((piece) => piece.length > 0);
    if (pieces.length < 2) {
      return chunk;
    }
    const whole = pieces.join('');
    const minUnknown =
      pieces.length === 2 ? MIN_UNKNOWN_LETTERS.oneMark : MIN_UNKNOWN_LETTERS.moreMarks;
    const best: (Reading | null)[] = [{ unknown: 0, words: [] }];
    for (let end = 1; end <= pieces.length; end += 1) {
      let choice: Reading | null = null;
      let word = '';
      for (let start = end - 1; start >= Math.max(0, end - MAX_PIECES_IN_WORD); start -= 1) {
        word = pieces[start] + word;
        const before = best[start];
        const fits = isKnown(word);
        if (!before || (!fits && word.length < minUnknown)) {
          continue;
        }
        const unknown = before.unknown + (fits ? 0 : word.length);
        if (
          !choice ||
          unknown < choice.unknown ||
          (unknown === choice.unknown && before.words.length + 1 < choice.words.length)
        ) {
          choice = { unknown, words: [...before.words, word] };
        }
      }
      best[end] = choice;
    }
    return best[pieces.length]?.words.join(' ') ?? whole;
  }

  return (text) =>
    text.replace(CHUNK_RE, (chunk) =>
      chunk.search(INVISIBLE_MARKS_RE) < 0 ? chunk : readChunk(chunk),
    );
}
