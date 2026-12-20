// Pure search vocabulary and text helpers usable in browser and server; intentionally omits 'server-only'.
import { normalizeSearch } from '@/lib/search-normalize';

export const INVISIBLE_QUERY_CHAR_RE =
  /[\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/g;

const RAW_FILLER_WORDS = [
  // English question and glue words
  'a', 'an', 'the', 'how', 'do', 'does', 'did', 'i', 'me', 'my', 'mine',
  'you', 'your', 'yours', 'we', 'our', 'us', 'they', 'them', 'their', 'it',
  'its', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am', 'to', 'in',
  'on', 'at', 'for', 'with', 'from', 'of', 'and', 'or', 'but', 'if', 'then',
  'than', 'so', 'can', 'could', 'should', 'would', 'will', 'shall', 'may',
  'might', 'what', 'why', 'where', 'when', 'which', 'who', 'whom', 'whose',
  'this', 'that', 'these', 'those', 'there', 'here', 'have', 'has', 'had',
  'please', 'need', 'want', 'help', 'about', 'show', 'find', 'search', 'tell',
  'give', 'looking', 'look', 'into', 'says', 'say', 'some', 'any', 'all',
  'one', 'thing', 'things', 'something', 'anything', 'can', 'could', 't',
  // Arabic question, glue and pronoun words (normalised by normalizeSearch)
  'كيف', 'ما', 'ماذا', 'هل', 'لماذا', 'اين', 'متي', 'من', 'في', 'علي',
  'الي', 'عن', 'هو', 'هي', 'هذا', 'هذه', 'ذلك', 'تلك', 'مع', 'او', 'ان',
  'التي', 'الذي', 'كم', 'عندي', 'لدي', 'اريد', 'ابغي', 'احب', 'احتاج',
  'ممكن', 'فضلك', 'يا', 'لو', 'اذا', 'كان', 'كانت', 'يكون', 'فيه', 'فيها',
  'فيهم', 'هناك', 'هنا', 'اي', 'ايضا', 'ثم', 'لكن', 'بس', 'يعني', 'شي',
  'شيء', 'عند', 'عندنا', 'عندك', 'عندكم', 'ليه', 'ليش', 'شو', 'ايش', 'ويش',
  'انا', 'انت', 'نحن', 'هم', 'هن', 'به', 'بها', 'بهما', 'بهم', 'له', 'لها',
  'لهم', 'وسبب', 'ليه', 'و', 'ف', 'ب', 'ل', 'ك',
];

export const FILLER_WORDS: ReadonlySet<string> = new Set(
  RAW_FILLER_WORDS.map((word) => normalizeSearch(word)),
);

const FILLER_CONJUNCTION_PREFIXES = [
  'وبال', 'فبال', 'وال', 'فال', 'وب', 'فب', 'ول', 'فل', 'و', 'ف',
] as const;

export function isFillerWord(token: string): boolean {
  if (FILLER_WORDS.has(token)) return true;
  for (const prefix of FILLER_CONJUNCTION_PREFIXES) {
    if (token.length > prefix.length && token.startsWith(prefix)) {
      if (FILLER_WORDS.has(token.slice(prefix.length))) return true;
    }
  }
  return false;
}

export const CODE_COUNTING_WORDS: ReadonlySet<string> = new Set(
  [
    'page', 'step', 'part', 'no', 'number', 'model', 'item', 'line', 'unit',
    'صفحه', 'صفحة', 'خطوه', 'خطوة', 'رقم', 'الرقم', 'جزء', 'بند', 'نمره',
    'نمرة', 'موديل', 'طراز', 'صفحه', 'خطوة',
  ].map((word) => normalizeSearch(word)),
);

export const ARABIC_PREFIXES = [
  'وبال', 'فبال', 'وال', 'بال', 'فال', 'كال', 'ولل', 'لل', 'ال', 'وب', 'ول',
  'فل', 'و', 'ف', 'ب', 'ل', 'ك',
] as const;

export const ARABIC_PREFIX_FORMS = [
  '', 'ال', 'و', 'وال', 'ف', 'فال', 'ب', 'بال', 'وب', 'وبال', 'ك', 'كال',
  'ل', 'لل', 'ول', 'ولل',
] as const;

export const ARABIC_PRONOUN_SUFFIXES = [
  'ها', 'هم', 'هن', 'كم', 'كن', 'نا', 'ه', 'ك', 'ي',
] as const;

export const TOOL_TERMS: ReadonlyArray<{
  key: string;
  en: readonly string[];
  ar: readonly string[];
}> = [
  { key: 'screwdriver', en: ['screwdriver', 'screwdriver set'], ar: ['مفك', 'مفك براغي', 'مفكات'] },
  { key: 'hammer', en: ['hammer'], ar: ['مطرقة', 'شاكوش'] },
  { key: 'pliers', en: ['pliers'], ar: ['كماشة', 'زرادية'] },
  { key: 'drill', en: ['drill', 'power drill'], ar: ['مثقاب', 'دريل'] },
  { key: 'angle grinder', en: ['angle grinder', 'grinder'], ar: ['جلاخة زاوية', 'صاروخ'] },
  { key: 'wrench', en: ['wrench', 'spanner', 'adjustable spanner', 'socket wrench'], ar: ['مفتاح', 'مفتاح ربط', 'مفتاح انجليزي', 'مفتاح إنجليزي'] },
  { key: 'tape measure', en: ['tape measure', 'measuring tape'], ar: ['شريط قياس', 'متر شريط'] },
  { key: 'multimeter', en: ['multimeter'], ar: ['ملتيميتر', 'ملتيمتر'] },
  { key: 'torch', en: ['torch', 'flashlight'], ar: ['مصباح يدوي', 'كشاف'] },
  { key: 'saw', en: ['saw', 'hand saw'], ar: ['منشار'] },
  { key: 'spirit level', en: ['spirit level', 'level'], ar: ['ميزان ماء', 'ميزان'] },
  { key: 'ptfe tape', en: ['ptfe tape', 'thread tape', 'plumbers tape'], ar: ['شريط تفلون', 'تفلون'] },
  { key: 'bucket', en: ['bucket'], ar: ['دلو', 'سطل'] },
];

export const SIZE_UNIT_WORDS = [
  'كيلوباسكال', 'كيلو باسكال', 'ميجاباسكال', 'ملي أمبير', 'مللي أمبير',
  'ملي امبير', 'مللي امبير', 'كيلوفولت', 'كيلو فولت', 'كيلوواط', 'كيلو واط',
  'كيلووات', 'كيلو وات', 'كيلوغرام', 'نيوتن متر', 'متر مكعب', 'متر مربع',
  'degree celsius', 'degrees celsius', 'degree fahrenheit', 'degrees fahrenheit',
  'millimetres', 'millimeters', 'millimetre', 'millimeter', 'centimetres',
  'centimeters', 'centimetre', 'centimeter', 'kilometres', 'kilometers',
  'kilometre', 'kilometer', 'metres', 'meters', 'metre', 'meter', 'inches',
  'inch', 'feet', 'foot', 'celsius', 'fahrenheit', 'kilovolts', 'kilovolt',
  'millivolts', 'millivolt', 'volts', 'volt', 'kilowatts', 'kilowatt',
  'milliwatts', 'milliwatt', 'watts', 'watt', 'milliamps', 'milliamperes',
  'amperes', 'ampere', 'amps', 'amp', 'kilopascals', 'kilopascal',
  'megapascals', 'megapascal', 'pascals', 'pascal', 'ohms', 'ohm',
  'kv', 'ω', 'μf', 'µf', 'uf', 'o c', 'oc',
  'درجة مئوية', 'درجه مئويه', 'درجة فهرنهايت', 'درجه فهرنهايت', 'فهرنهايت',
  'مئوية', 'بوصة', 'بوصه', 'متر', 'غرام', 'كجم', 'كغ', 'فولت', 'امبير',
  'واط', 'لتر', 'بار', 'باسكال', 'مم', 'سم', 'مل', 'غم', 'كم', '°c', '°f',
  'ºc', 'ºf', '℃', '℉', 'mm2', 'mm²', 'm3', 'm³', 'km', 'cm', 'mm', 'psi',
  'kpa', 'mpa', 'nm', 'n m', 'n·m', 'n.m', 'ml', 'kg', 'kw', 'pa', 'bar',
  'ft', 'in', 'lb', 'mm', 'cm', 'mm', 'مئويه', 'م', 'غ', 'ل', 'v', 'a',
  'w', 'g', 'l', 'm',
] as const;

export const SIZE_UNIT_PATTERN = [...SIZE_UNIT_WORDS]
  .sort((a, b) => b.length - a.length)
  .map((unit) => unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join('|');
