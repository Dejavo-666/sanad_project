/**
 * Temporary, deliberately conservative lesson-content scanner. Task 21 replaces
 * this with the full sourced-claim scanner. Ordinary counts are not technical
 * claims because only the units below can produce a hit.
 *
 * Abbreviations whose case carries meaning (V, A, W and L in particular) are
 * matched separately from word forms. This prevents ordinary prose such as
 * "Take 2 a day" from becoming an electrical claim. Lower-case `v` and `w`
 * count only when written directly after the number ("12v", "60w").
 */
const caseSensitiveUnits = [
  String.raw`N\s*[·.\-]?\s*m`,
  String.raw`V\s*(?:AC|DC|ac|dc)`,
  String.raw`mV`,
  String.raw`Pa`,
  String.raw`Ω`,
  String.raw`VA`,
  String.raw`Wh`,
  String.raw`Ah`,
  String.raw`V`,
  String.raw`A`,
  String.raw`W`,
  String.raw`L`,
];

/** Units with no ordinary-word meaning, matched in any letter case. */
const wordAndArabicUnits = [
  String.raw`newtons?[\s-]+(?:metres?|meters?)`,
  String.raw`kilograms?[\s-]*force`,
  String.raw`kgf`,
  // Imperial torque ("45 ft-lb", "30 lb-ft", "20 in·lbs").
  String.raw`(?:ft|foot|feet|in|inch(?:es)?)[\s.·\-]*(?:lbs?|pounds?)(?:[\s.·\-]*f(?:orce)?)?`,
  String.raw`(?:lbs?|pounds?)(?:[\s.·\-]*f)?[\s.·\-]*(?:ft|foot|feet|in|inch(?:es)?)`,
  String.raw`m(?:illi)?\s*bars?`,
  String.raw`hPa`,
  String.raw`m\s*/\s*s`,
  // Doses and application rates ("5 mg/L", "2 g per litre", "50 kg/ha").
  String.raw`(?:mg|g|kg|ml|milligrams?|grams?|kilograms?|millilit(?:res?|ers?))\s*(?:/|per)\s*(?:lit(?:res?|ers?)|L|ha|hectares?|kg|m²|m2)`,
  String.raw`mg`,
  String.raw`milligrams?`,
  String.raw`quarts?`,
  String.raw`pints?`,
  String.raw`cc`,
  String.raw`kilo\s*pascals?`,
  String.raw`mega\s*pascals?`,
  String.raw`kPa`,
  String.raw`MPa`,
  String.raw`psi`,
  String.raw`bars?`,
  String.raw`rpm`,
  String.raw`km\s*/\s*h`,
  String.raw`kph`,
  String.raw`mph`,
  String.raw`ohms?`,
  String.raw`ppm`,
  String.raw`g\s*/\s*L`,
  String.raw`ml\s*/\s*L`,
  String.raw`ml`,
  String.raw`mA`,
  String.raw`mAh`,
  String.raw`kW`,
  String.raw`kWh`,
  String.raw`kV`,
  String.raw`kVA`,
  String.raw`volts?`,
  String.raw`kilovolts?`,
  String.raw`amps?`,
  String.raw`amperes?`,
  String.raw`milliamps?`,
  String.raw`amp[\s-]*hours?`,
  String.raw`watts?`,
  String.raw`kilowatts?`,
  String.raw`(?:kilo)?watt[\s-]*hours?`,
  String.raw`[°º]\s*[CF]`,
  String.raw`degrees?(?:\s+(?:Celsius|Fahrenheit|C|F))?`,
  String.raw`milli\s*lit(?:res?|ers?)`,
  String.raw`millilit(?:res?|ers?)`,
  String.raw`lit(?:res?|ers?)`,
  String.raw`gallons?`,
  String.raw`نيوتن\s*[·.\-]?\s*متر`,
  String.raw`كيلوغرام\s*قوة`,
  String.raw`كيلوجرام\s*قوة`,
  String.raw`(?:كغ|كجم)\s*قوة`,
  String.raw`كيلو\s*باسكال`,
  String.raw`(?:ميجا|ميغا)\s*باسكال`,
  String.raw`رطل\s*لكل\s*بوصة`,
  String.raw`(?:ملي|ميلي)\s*(?:أمبير|امبير)`,
  String.raw`كيلو\s*واط`,
  String.raw`كيلو\s*فولت`,
  String.raw`(?:لفة|دورة)\s*(?:في\s*)?(?:الدقيقة|دقيقة)`,
  String.raw`(?:لفة|دورة)\s*/\s*دقيقة`,
  String.raw`(?:كم|كيلومتر)\s*(?:/|في)\s*(?:الساعة|ساعة)`,
  String.raw`[°º]\s*[مف]`,
  String.raw`(?:ملي|ميلي)\s*(?:بار|فولت)`,
  String.raw`باسكال`,
  String.raw`(?:ملغ|مغ|مجم|ملجم|مليغرام|مليجرام)`,
  String.raw`(?:مل|ملغ|مجم|غ|جم|غرام|جرام|كغ|كجم|كيلوغرام|كيلوجرام)\s*(?:/|لكل|في)\s*(?:لتر|اللتر|هكتار|الهكتار|كغ|كجم)`,
  String.raw`درج(?:ة|ات)(?:\s+(?:مئوية|فهرنهايت))?`,
  String.raw`جزء\s*(?:في\s*)?(?:المليون|مليون)`,
  String.raw`(?:جم|غ|جرام|غرام)\s*/\s*لتر`,
  String.raw`مل\s*/\s*لتر`,
  String.raw`(?:مل|ميل)(?:ي|ل)?\s*لتر`,
  String.raw`مل`,
  String.raw`فولت`,
  String.raw`أمبير`,
  String.raw`امبير`,
  String.raw`واط`,
  String.raw`بار`,
  String.raw`أوم`,
  String.raw`اوم`,
  String.raw`لتر`,
  String.raw`(?:جالون|غالون)`,
];

const digit = String.raw`[\d٠-٩۰-۹]`;
const numberPattern = String.raw`${digit}+(?:[.,٫٬]${digit}+)*`;
const arabicEnding = String.raw`(?:اً|ًا|ً|ٍ|ٌ|ات)?`;

function pattern(
  units: string[],
  flags: string,
  options: { arabicEndings?: boolean; rejectHyphen?: boolean; allowHyphen?: boolean } = {},
): RegExp {
  // Longer alternatives first, so "kWh" wins over "kW" and "mAh" over "mA".
  const alternatives = [...units]
    .sort((left, right) => right.length - left.length)
    .map((unit) => `(?:${unit})${options.arabicEndings && /[؀-ۿ]/u.test(unit) ? arabicEnding : ''}`)
    .join('|');
  const wordEnd = options.rejectHyphen
    ? String.raw`(?![\p{L}\p{N}_-])`
    : String.raw`(?![\p{L}\p{N}_])`;
  // "12-volt" and "13-amp" are common spellings; symbols keep a plain gap.
  const gap = options.allowHyphen ? String.raw`(?:\s*-\s*|\s*)` : String.raw`\s*`;
  return new RegExp(
    String.raw`(?<![\p{L}\p{N}_])(${numberPattern})${gap}(${alternatives})${wordEnd}`,
    flags,
  );
}

const caseSensitivePattern = pattern(caseSensitiveUnits, 'gu', { rejectHyphen: true });
const attachedLowerCasePattern = new RegExp(
  String.raw`(?<![\p{L}\p{N}_])(${numberPattern})([vw])(?![\p{L}\p{N}_-])`,
  'gu',
);
const wordAndArabicPattern = pattern(wordAndArabicUnits, 'giu', { arabicEndings: true, allowHyphen: true });

/** Return each unsupported number-and-unit claim found in the supplied text. */
export function claimsLite(text: string): string[] {
  const matches = [
    ...Array.from(text.matchAll(caseSensitivePattern)),
    ...Array.from(text.matchAll(attachedLowerCasePattern)),
    ...Array.from(text.matchAll(wordAndArabicPattern)),
  ];
  matches.sort((left, right) =>
    (left.index ?? 0) - (right.index ?? 0) || right[0].length - left[0].length,
  );
  const selected: RegExpMatchArray[] = [];
  let occupiedUntil = -1;
  for (const match of matches) {
    const start = match.index ?? 0;
    if (start < occupiedUntil) continue;
    selected.push(match);
    occupiedUntil = start + match[0].length;
  }
  return selected.map((match) => match[0].trim());
}
