// Safety level of a lesson picture slot, used by the picture queue and the contact sheets.
// Shared by CLI scripts and tests; intentionally omits 'server-only'.
import fs from 'node:fs';
import { resolveProductPath } from '../../db/migrate';
import type { LocalizedText } from '../../db/schema';
import {
  parsePictureSlot,
  pictureSlotForImage,
  pictureSlotForStep,
} from '../lesson-editor/types';
import { dangerSchema } from './content-check-syllabus';
import type { LessonContent } from './types';

export type PictureSafety = 'warning' | 'danger' | 'normal';

export type PictureSafetyLesson = {
  field?: string;
  categorySlug?: string;
  moduleTitle?: LocalizedText | string | null;
  topic?: string | null;
  content?: LessonContent | null;
  enContent?: LessonContent | null;
  lesson?: LessonContent | null;
  blocks?: LessonContent['blocks'];
  dangerous?: boolean;
  type?: string;
};

const invisibleChars = /[\p{Cf}\u00AD]+/gu;

const DANGER_CONFIG = dangerSchema.parse(
  JSON.parse(
    fs.readFileSync(resolveProductPath('content', 'academy', 'dangerous-topics.json'), 'utf8'),
  ),
);

function normalizeToken(word: string): string {
  return word
    .normalize('NFKC')
    .replace(invisibleChars, '')
    .toLocaleLowerCase()
    .replace(/[\u0640\p{M}]+/gu, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

function textTokens(text: string): string[] {
  return text
    .normalize('NFKC')
    .replace(invisibleChars, '')
    .toLocaleLowerCase()
    .replace(/[\u0640\p{M}]+/gu, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map(normalizeToken);
}

// Protective equipment, electricity, gas and fire, chemicals, lifting, heights and blades.
const EN_DANGER_WORDS = new Set(
  `
  protective protection ppe goggles goggle glasses glove gloves gloved helmet helmets mask masked masks
  respirator respirators earplug earplugs earmuff earmuffs apron aprons coveralls shield shields boot boots
  vest vests overalls
  electric electrical electricity live voltage plug socket outlet wiring wire wires cable cables fuse fuses
  breaker breakers circuit shock electrocution mains volt volts battery batteries
  gas gases propane butane lpg fume fumes flue fire flame flames burning burn burns spark sparks sparking
  smoke smoking extinguisher extinguishers ignite ignition
  chemical chemicals acid acids alkali solvent solvents pesticide pesticides herbicide herbicides
  insecticide insecticides fungicide fungicides bleach ammonia antifreeze corrosive toxic poison poisonous
  vapour vapor paint thinner
  lift lifting lifted jack jacks jacking hoist hoists crane cranes sling slings pulley pulleys winch winches
  ladder ladders roof roofs roofing rooftop scaffold scaffolds scaffolding height heights climb climbing
  rung rungs eaves gutter gutters
  blade blades saw saws sawing knife knives cutter cutters cutting grinder grinders shears scissors
  propeller propellers chisel chisels
  `
    .split(/\s+/)
    .filter(Boolean),
);

const AR_DANGER_WORDS = new Set(
  `
  واقي واقية وقاية حماية نظارات نظارة قفازات قفاز قناع أقنعة كمامة كمامات خوذة خوذات سماعات سدادات
  مريول سترة وزرة أفرول معطف درع دروع
  كهرباء كهربائي كهربائية كهربائيًا جهد فولت فولط بطارية بطاريات سلك أسلاك كابل كابلات قاطع قواطع
  فيوز فيوزات مقبس مقابس قابس قوابس مفتاح مفاتيح توصيل صدمة صعقة تيار
  غاز غازات بروبان بوتان أسطوانة أسطوانات مدخنة مداخن أبخرة بخار دخان نار لهب لهيب حريق حرائق اشتعال
  إشعال شرر شرارة مطفأة مطافئ إطفاء حرق حرقان احتراق
  كيمياء كيميائي كيميائية كيماوي كيماوية كيماويات كيمياوي كيمياوية كيمياويات كيميائيات حمض أحماض
  مذيب مذيبات مبيد مبيدات كلور مبيض أمونيا نشادر سموم سام سامة تآكل مواد وقود دهان مخفف
  رفع رافع رافعة رافعات مرفاع ونش ونشات سلسلة سلاسل حمل يحمل حمولة
  سلم سلالم سقالة سقالات سطح أسطح سقف أسقف علو ارتفاع مرتفع تسلق صعود ميزاب مزاريب
  شفرة شفرات نصل أنصال منشار مناشير سكين سكاكين مقص مقصات جلاخة جلخ مثقاب مثاقب حفارة ريشة ريش
  مروحة مراوح محراث
  `
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeToken),
);

const AR_PREFIXES = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'];

const AR_SUFFIXES = new Set([
  '',
  'ه',
  'ها',
  'هما',
  'هم',
  'هن',
  'كما',
  'كم',
  'كن',
  'ك',
  'نا',
  'ني',
  'ي',
  'ا',
  'ان',
  'ين',
  'ات',
  'ون',
  'تان',
  'تين',
]);

function arabicCoreMatches(candidate: string, expected: string): boolean {
  const variants = new Set<string>([expected]);
  if (expected.endsWith('ه')) {
    const stem = expected.slice(0, -1);
    variants.add(`${stem}ت`);
    variants.add(`${stem}ات`);
    variants.add(`${stem}تان`);
    variants.add(`${stem}تين`);
  }
  for (const variant of variants) {
    if (candidate.startsWith(variant) && AR_SUFFIXES.has(candidate.slice(variant.length))) {
      return true;
    }
  }
  return false;
}

function arabicWordMatches(candidate: string, expected: string): boolean {
  if (arabicCoreMatches(candidate, expected)) return true;
  let word = candidate;
  for (let count = 0; count < 2; count += 1) {
    const prefix = AR_PREFIXES.find(
      (item) => word.startsWith(item) && word.length - item.length >= 2,
    );
    if (!prefix) break;
    word = word.slice(prefix.length);
    if (arabicCoreMatches(word, expected)) return true;
  }
  return false;
}

function topicTokenMatches(word: string, expected: string): boolean {
  if (word === expected) return true;
  if (/[\u0600-\u06ff]/u.test(expected)) return arabicWordMatches(word, expected);
  return false;
}

function topicTextMatches(text: string, phrase: string): boolean {
  const textWords = textTokens(text);
  const phraseWords = textTokens(phrase);
  if (phraseWords.length === 0) return false;
  return textWords.some((_, start) =>
    phraseWords.every((expected, offset) => {
      const word = textWords[start + offset];
      return word !== undefined && topicTokenMatches(word, expected);
    }),
  );
}

function briefMentionsDanger(brief: string): boolean {
  for (const token of textTokens(brief)) {
    if (/^[a-z0-9]+$/i.test(token)) {
      if (EN_DANGER_WORDS.has(token)) return true;
      if (token.endsWith('es') && EN_DANGER_WORDS.has(token.slice(0, -2))) return true;
      if (token.endsWith('s') && EN_DANGER_WORDS.has(token.slice(0, -1))) return true;
    } else {
      for (const expected of AR_DANGER_WORDS) {
        if (arabicWordMatches(token, expected)) return true;
      }
    }
  }
  return false;
}

function safetyContent(lesson: PictureSafetyLesson | LessonContent): LessonContent | null {
  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
  if (record.content) return record.content;
  if (record.enContent) return record.enContent;
  if (record.lesson) return record.lesson;
  if (Array.isArray(record.blocks)) return record as LessonContent;
  return null;
}

/** The brief of a picture slot, found the same way as `lessonPictureSlots` names the slots. */
function slotBrief(content: LessonContent, slot: string): string | null {
  for (const [blockIndex, block] of content.blocks.entries()) {
    if (block.type === 'image') {
      if (pictureSlotForImage(blockIndex) === slot) return block.picture.brief;
      continue;
    }
    if (block.type !== 'steps' && block.type !== 'order') continue;
    for (const entry of block.pictures ?? []) {
      if (pictureSlotForStep(blockIndex, entry.step) === slot) return entry.picture.brief;
    }
  }
  return null;
}

/** A warning block has no picture, so a picture counts as "warning" when a warning block stands right next to it. */
function nextToWarning(content: LessonContent | null, slot: string): boolean {
  const parsed = parsePictureSlot(slot);
  if (!parsed || !content?.blocks) return false;
  const before = content.blocks[parsed.blockIndex - 1];
  const after = content.blocks[parsed.blockIndex + 1];
  return before?.type === 'warning' || after?.type === 'warning';
}

export function pictureSafety(
  lesson: PictureSafetyLesson | LessonContent,
  slot: string,
): PictureSafety {
  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
  if (record.type === 'warning') return 'warning';
  const content = safetyContent(lesson);
  if (nextToWarning(content, slot)) return 'warning';
  if (record.dangerous === true) return 'danger';
  const field = record.field ?? record.categorySlug;
  if (field && DANGER_CONFIG.fields[field]) return 'danger';
  const topicTexts: string[] = [];
  if (typeof record.moduleTitle === 'string') topicTexts.push(record.moduleTitle);
  else if (record.moduleTitle) topicTexts.push(record.moduleTitle.en, record.moduleTitle.ar);
  if (typeof record.topic === 'string') topicTexts.push(record.topic);
  for (const moduleRule of DANGER_CONFIG.modules) {
    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
    if (topicTexts.some((text) => words.some((word) => topicTextMatches(text, word)))) {
      return 'danger';
    }
  }
  if (content) {
    const brief = slotBrief(content, slot);
    if (brief !== null && briefMentionsDanger(brief)) return 'danger';
  }
  return 'normal';
}
