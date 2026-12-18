// Whole-word matching for the safety word list (content/safety/rules.json).
// Pure and shared: the safety rule engine uses it for every trigger and every
// allOf word, so typed questions, guides and lessons get the same verdict.
//
// Text and triggers must already be normalised with normalizeSafetyText (lower
// case, Arabic alef/yaa/taa marbuta forms folded, harakat, tatweel and
// zero-width or direction marks removed), so the patterns below only need the
// folded forms: taa marbuta is "ه", alef maqsura and hamza on yaa are "ي".
//
// A trigger matches only where it starts a word and ends a word, with these
// allowed changes:
// - Arabic: attached conjunctions, prepositions and the article in front of
//   each word ("والخزان", "بالمنشار", "للفرامل"), and endings for the dual,
//   sound plurals and attached pronouns after each word ("فراملها",
//   "خزانات", "مضختها", "بئرًا"), and the adjective endings ("غازية").
//   Words whose adjective means something else ("أساسيات", basics, from
//   "أساس", foundation) are handled with exceptions in rules.json.
// - English, on the last word and on a first word of four letters or more:
//   plural and verb endings ("brakes", "welded", "braking", "cutting",
//   "batteries", "cleaning the water tank"). Words of three letters or fewer
//   take only a plural ending, so "ev" never matches "ever" or "every".

const ARABIC_LETTER_RE = /[\u0600-\u06ff]/u;

// Letters and digits that can sit inside a word of normalised text: Latin
// (with accents), Greek, Cyrillic and Arabic letters and digits, never Arabic
// punctuation (، ؛ ؟ ۔). Written as ranges, not \p{L},
// because a Unicode property class makes each of the two thousand patterns
// slow to compile.
const WORD_CHAR =
  '[0-9a-z\\u00b2\\u00b3\\u00b9\\u00c0-\\u00d6\\u00d8-\\u00f6\\u00f8-\\u024f\\u0370-\\u03ff\\u0400-\\u04ff' +
  '\\u0621-\\u064a\\u0660-\\u0669\\u066e-\\u06d3\\u06d5\\u06ee-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff]';

// Conjunctions, prepositions and the article that Arabic attaches to a word.
// "ك" (like, as) alone is left out on purpose: it turned "كبير" (big) into a
// match for "بئر" (well, folded to "بير"); "كال" stays because it needs the
// article after it.
export const ARABIC_ATTACHED_PREFIXES: readonly string[] = [
  'وبال',
  'فبال',
  'وال',
  'فال',
  'بال',
  'كال',
  'ولل',
  'فلل',
  'لل',
  'ال',
  'وب',
  'ول',
  'فب',
  'فل',
  'و',
  'ف',
  'ب',
  'ل',
];

// Endings after an Arabic word: adjective, dual and sound plural endings,
// then an optional attached pronoun or the accusative alef ("بئرًا" is
// "بيرا" once harakat are removed).
const ARABIC_NUMBER_ENDINGS = ['يات', 'يين', 'يون', 'يه', 'ات', 'ان', 'ين', 'ون'];
const ARABIC_PRONOUN_ENDINGS = ['هما', 'كما', 'ها', 'هم', 'هن', 'كم', 'نا', 'ه', 'ك', 'ي', 'ا'];
// Words ending in taa marbuta (folded to "ه") change it to "ت" before an
// ending ("مضخه" -> "مضختها", "مضختان") and drop it for the plural ("مضخات").
const ARABIC_TAA_ENDINGS = ['تان', 'تين', 'ت'];

const ENGLISH_LONG_ENDINGS = ['ings', 'ing', 'ers', 'er', 'ies', 'ied', 'es', 'ed', 's', 'd'];
const ENGLISH_SHORT_ENDINGS = ['es', 's'];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function alternatives(values: readonly string[]): string {
  return values.map(escapeRegExp).join('|');
}

const ARABIC_PREFIX_GROUP = `(?:${alternatives(ARABIC_ATTACHED_PREFIXES)})?`;
const ARABIC_SUFFIX_GROUP = `(?:(?:${alternatives(ARABIC_NUMBER_ENDINGS)})?(?:${alternatives(ARABIC_PRONOUN_ENDINGS)})?)`;

function arabicWordPattern(word: string): string {
  const base = escapeRegExp(word);
  const forms = [`${base}${ARABIC_SUFFIX_GROUP}`];
  if (word.length > 2 && word.endsWith('ه')) {
    const stem = escapeRegExp(word.slice(0, -1));
    forms.push(`${stem}(?:${alternatives(ARABIC_TAA_ENDINGS)})(?:${alternatives(ARABIC_PRONOUN_ENDINGS)})?`);
    forms.push(`${stem}ات(?:${alternatives(ARABIC_PRONOUN_ENDINGS)})?`);
  }
  return `${ARABIC_PREFIX_GROUP}(?:${forms.join('|')})`;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function englishLastWordPattern(word: string): string {
  const base = escapeRegExp(word);
  if (!/^[a-z]+$/.test(word)) {
    // Codes and words with digits or symbols ("r134a", "3-phase", "a/c")
    // match as written, or with a plural ending.
    return `${base}(?:${alternatives(ENGLISH_SHORT_ENDINGS)})?`;
  }
  if (word.length <= 3) {
    return `${base}(?:${alternatives(ENGLISH_SHORT_ENDINGS)})?`;
  }
  const forms = [`${base}(?:${alternatives(ENGLISH_LONG_ENDINGS)})?`];
  const last = word[word.length - 1] ?? '';
  const beforeLast = word[word.length - 2] ?? '';
  if (last === 'e') {
    // brake -> braking, braked; pressure -> pressurised is not a form.
    forms.push(`${escapeRegExp(word.slice(0, -1))}(?:ings|ing|ers|er|ed)`);
  } else if (last === 'y' && !VOWELS.has(beforeLast)) {
    // battery -> batteries
    forms.push(`${escapeRegExp(word.slice(0, -1))}(?:ies|ied)`);
  } else if (!VOWELS.has(last) && last !== 'w' && last !== 'x' && last !== 'y' && VOWELS.has(beforeLast)) {
    // plug -> plugged, strip -> stripping
    forms.push(`${base}${escapeRegExp(last)}(?:ings|ing|ers|er|ed)`);
  }
  return `(?:${forms.join('|')})`;
}

function otherWordPattern(word: string): string {
  return escapeRegExp(word);
}

type CompiledTrigger = { words: readonly string[]; anchor: string; pattern?: RegExp };

const TRIGGER_CACHE = new Map<string, CompiledTrigger | null>();

// A plain substring every match must contain. It is checked before the
// pattern, and the pattern is only built the first time the anchor is found,
// so the two thousand triggers stay cheap.
function anchorFor(words: readonly string[]): string {
  let anchor = '';
  for (const word of words) {
    const core = word.length > 3 ? word.slice(0, -1) : word;
    if (core.length > anchor.length) {
      anchor = core;
    }
  }
  return anchor;
}

function buildPattern(words: readonly string[]): RegExp {
  const parts = words.map((word, index) => {
    if (ARABIC_LETTER_RE.test(word)) {
      return arabicWordPattern(word);
    }
    // The last word takes plural and verb endings; so does a leading verb of
    // four letters or more ("cleaning the water tank", "removing the wall").
    if (index === words.length - 1 || (index === 0 && /^[a-z]{4,}$/.test(word))) {
      return englishLastWordPattern(word);
    }
    return otherWordPattern(word);
  });
  return new RegExp(
    `(?<!${WORD_CHAR})${parts.join('\\s+')}(?!${WORD_CHAR})`,
  );
}

function compileTrigger(normalizedTrigger: string): CompiledTrigger | null {
  const cached = TRIGGER_CACHE.get(normalizedTrigger);
  if (cached !== undefined) {
    return cached;
  }
  const words = normalizedTrigger.split(' ').filter(Boolean);
  const compiled = words.length > 0 ? { words, anchor: anchorFor(words) } : null;
  TRIGGER_CACHE.set(normalizedTrigger, compiled);
  return compiled;
}

function patternOf(compiled: CompiledTrigger): RegExp {
  compiled.pattern ??= buildPattern(compiled.words);
  return compiled.pattern;
}

/**
 * Builds the whole-word pattern for one normalised trigger. Returns null for
 * an empty trigger.
 */
export function triggerPattern(normalizedTrigger: string): RegExp | null {
  const compiled = compileTrigger(normalizedTrigger);
  return compiled ? patternOf(compiled) : null;
}

/** True when the normalised trigger occurs in the normalised text as whole words. */
export function textHasTrigger(normalizedText: string, normalizedTrigger: string): boolean {
  const compiled = compileTrigger(normalizedTrigger);
  if (!compiled || !normalizedText.includes(compiled.anchor)) {
    return false;
  }
  return patternOf(compiled).test(normalizedText);
}

/**
 * True when `index` starts a word in `text`, either directly or after one of
 * the attached Arabic prefixes ("بالمتر", "والمترين").
 */
export function hasWordStartBoundary(text: string, index: number): boolean {
  if (index <= 0) {
    return true;
  }
  const prev = text[index - 1] ?? '';
  if (!/[\p{L}\p{N}]/u.test(prev)) {
    return true;
  }
  const current = text[index] ?? '';
  if (!ARABIC_LETTER_RE.test(current)) {
    return false;
  }
  let wordStart = index;
  while (wordStart > 0 && /[\p{L}\p{N}]/u.test(text[wordStart - 1] ?? '')) {
    wordStart -= 1;
  }
  return ARABIC_ATTACHED_PREFIXES.includes(text.slice(wordStart, index));
}
