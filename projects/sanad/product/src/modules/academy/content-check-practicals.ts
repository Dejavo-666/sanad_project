import fs from 'node:fs';
import path from 'node:path';
import { claimsLite } from '@/lib/claims-lite';
import { scanClaims } from '@/modules/claims/scan';
import { textHasProfessionalOnlyHandsOn } from '@/modules/guides/checks';
import { normalizeSafetyText } from '@/modules/safety/rules';
import type { CoursesFile } from './types';
import { practicalsFileSchema } from './types-practicals';
import type {
  AcademyCheckOptions,
  AcademyContentIssue,
} from './content-check-types';
import { collectStrings } from './content-check-syllabus';
import { error, readJson, schemaErrors } from './content-check-utils';

const AR_UNCLEAR_RAW_RE = /(?<![\p{L}])غير\s+الواضح[ةه](?![\p{L}])/gu;
const AR_UNCLEAR_NORMALIZED_RE = /(?<![\p{L}])غير\s+الواضحه(?![\p{L}])/gu;

const GAS_OBJECT_EN =
  '(?:gas|lpg|propane|butane|valve|pilot|burner|flame|regulator|heater)';
// A gas verb counts only when its object follows within two words ("open the
// gas valve", "light the pilot burner"), not anywhere later in the sentence:
// "Start your observation at the gas meter" and "the open meter cupboard
// beside the gas valve" are observe-only. "Turn/switch ... on" is caught in both
// word orders ("turn on the heater", "turn the gas valve on").
const EN_WORD = "[a-z'-]+";
const GAS_ACTION_EN_RE = new RegExp(
  `\\b(?:open(?:s|ed|ing)?|light(?:s|ed|ing)?|ignit(?:e|es|ed|ing)|relight(?:s|ed|ing)?|operat(?:e|es|ed|ing)|start(?:s|ed|ing)?|repair(?:s|ed|ing)?|replac(?:e|es|ed|ing)|install(?:s|ed|ing)?|connect(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|adjust(?:s|ed|ing)?|test(?:s|ed|ing)?|bleed(?:s|ing)?|bled)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:e?s)?\\b)` +
    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\s+on\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:e?s)?\\b)` +
    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:e?s)?(?:\\s+${EN_WORD})?\\s+on\\b)`,
  'g',
);

const GAS_OBJECT_AR =
  '(?:ال)?(?:غاز|صمام|محبس|موقد|سخان|شعله|لهب|مدخنه|منظم|خرطوم|انبوب|وقود)';
const GAS_ACTION_AR =
  '(?:[وفبلك]?)(?:افتح|فتح|يفتح|تفتح|نفتح|افتحي|افتحوا|اشعل|شعل|يشعل|تشعل|نشعل|اشعلي|اشعلوا|اشعال|اشتعال|اوقد|يوقد|توقد|ايقاد|ولع|يولع|تولع|توليع|شغل|يشغل|تشغل|شغلي|شغلوا|تشغيل|اشتغل|يشتغل|اصلح|يصلح|تصليح|استبدل|يستبدل|استبدال|بدل|يبدل|تبديل|ركب|يركب|تركيب|فك|يفك|تفك|فكي|فكوا|فكك|افصل|يفصل|فصل|وصل|يوصل|توصيل|اوصل|اختبر|يختبر|اختبار|اضبط|يضبط|ضبط|عدل|يعدل|تعديل|ادير|يدير|تدير|تنفس|ينفس|تنفيس|اسحب|يسحب|سحب|نظف|ينظف|تنظيف|غسل|يغسل|غسيل)';
// Same distance rule in Arabic: the gas object within two words of the verb.
const GAS_ACTION_AR_RE = new RegExp(
  `(?<![\\p{L}])${GAS_ACTION_AR}(?![\\p{L}])(?=\\s+(?:[^\\s.!?؟،؛]+\\s+){0,2}[وفبلك]?${GAS_OBJECT_AR})`,
  'gu',
);

function practicalTextIsHandsOn(text: string): boolean {
  // "غير الواضحة" means "unclear", not the imperative "change the unclear...".
  // Masking only that phrase keeps the shared hands-on check usable on practical
  // marking lists without editing its verb list.
  const safeText = text.replace(AR_UNCLEAR_RAW_RE, 'الواضحة');
  if (textHasProfessionalOnlyHandsOn(safeText)) return true;

  const normalized = normalizeSafetyText(safeText)
    .replace(AR_UNCLEAR_NORMALIZED_RE, 'الواضحه')
    .replace(/(?<![\p{L}])[وفب]?عدم(?=$|[^\p{L}])/gu, ' عدم ')
    .replace(/(?:^|\s)(?:من\s+دون|بدون|بلا)(?=\s|$)/g, ' عدم ')
    .replace(/\bnot\b/g, ' do not ');
  const mapped = normalized
    .replace(GAS_ACTION_EN_RE, ' remove ')
    .replace(GAS_ACTION_AR_RE, ' ازل ');
  if (mapped === normalized) return false;
  return textHasProfessionalOnlyHandsOn(mapped);
}

export function checkPracticalsFile(
  dir: string,
  outline: CoursesFile,
  options: AcademyCheckOptions,
  issues: AcademyContentIssue[],
): void {
  const filePath = path.join(dir, 'practicals.json');
  if (!fs.existsSync(filePath)) return;
  const file = 'practicals.json';
  let raw: unknown;
  try {
    raw = readJson(filePath);
  } catch (cause) {
    error(issues, file, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`);
    return;
  }
  const parsed = practicalsFileSchema.safeParse(raw);
  if (!parsed.success) {
    schemaErrors(issues, file, parsed);
    return;
  }
  const modules = new Map<
    string,
    {
      field: string;
      level: number;
      slug: string;
      title: { en: string; ar: string };
    }
  >();
  for (const category of outline.categories) {
    for (const levelEntry of category.levels) {
      for (const courseModule of levelEntry.modules) {
        modules.set(courseModule.slug, {
          field: category.slug,
          level: levelEntry.level,
          slug: courseModule.slug,
          title: courseModule.title,
        });
      }
    }
  }
  const data = parsed.data;
  if (data.practicals.length < 20) {
    error(issues, file, `Expected at least 20 practical tasks (found ${data.practicals.length}).`);
  }
  const seenIds = new Set<string>();
  for (const practical of data.practicals) {
    const extra = { field: practical.field, slug: practical.moduleSlug, level: practical.level };
    if (options.field && practical.field !== options.field) continue;
    if (seenIds.has(practical.id)) {
      error(issues, file, `Duplicate practical id "${practical.id}".`, extra);
    }
    seenIds.add(practical.id);
    const moduleInfo = modules.get(practical.moduleSlug);
    if (!moduleInfo) {
      error(issues, file, `Practical "${practical.id}" uses unknown module slug "${practical.moduleSlug}".`, extra);
    } else {
      if (moduleInfo.field !== practical.field) {
        error(issues, file, `Practical "${practical.id}" field "${practical.field}" does not match module field "${moduleInfo.field}".`, extra);
      }
      if (moduleInfo.level !== practical.level) {
        error(issues, file, `Practical "${practical.id}" level ${practical.level} does not match module level ${moduleInfo.level}.`, extra);
      }
    }
    if (practical.instructions.en.length !== practical.instructions.ar.length) {
      error(issues, file, `Practical "${practical.id}" English and Arabic instruction counts differ.`, extra);
    }
    if (practical.requiredPhotos.en.length !== practical.requiredPhotos.ar.length) {
      error(issues, file, `Practical "${practical.id}" English and Arabic required photo counts differ.`, extra);
    }
    if (practical.markingList.en.length !== practical.markingList.ar.length) {
      error(issues, file, `Practical "${practical.id}" English and Arabic marking point counts differ.`, extra);
    }
    if (practical.markingList.en.length < 3 || practical.markingList.en.length > 5) {
      error(issues, file, `Practical "${practical.id}" must have 3-5 marking points (found ${practical.markingList.en.length}).`, extra);
    }
    for (const entry of collectStrings(practical, [], `practicals`)) {
      const hitLite = claimsLite(entry.text);
      const hitScan = scanClaims(entry.text, []);
      if (hitLite.length > 0 || hitScan.length > 0) {
        const values = [...hitLite, ...hitScan.map((hit) => hit.text)];
        const unique = Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
        error(issues, file, `Unsupported numeric claim in practical "${practical.id}" at ${entry.path}: ${unique.join(', ')}.`, extra);
      }
    }
    const isGasModule =
      /(?:^|-)gas(?:-|$)/i.test(practical.moduleSlug) ||
      (moduleInfo !== undefined &&
        (/gas/i.test(moduleInfo.title.en) || /غاز/.test(moduleInfo.title.ar)));
    if (practical.field === 'electrical' || isGasModule) {
      const texts = [
        practical.title.en,
        practical.title.ar,
        practical.description.en,
        practical.description.ar,
        ...practical.instructions.en,
        ...practical.instructions.ar,
        ...practical.requiredPhotos.en,
        ...practical.requiredPhotos.ar,
        ...practical.markingList.en,
        ...practical.markingList.ar,
      ];
      if (texts.some((text) => practicalTextIsHandsOn(text))) {
        error(issues, file, `Practical "${practical.id}" in electrical or gas work must be observe-and-record only.`, extra);
      }
    }
  }
}
