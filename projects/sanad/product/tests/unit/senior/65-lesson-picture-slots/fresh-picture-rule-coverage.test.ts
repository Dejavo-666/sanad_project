import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  lessonContentSchema,
  type LessonContent,
} from '@/modules/academy/types';

const lessonsRoot = path.join(process.cwd(), 'content', 'academy', 'lessons');

type Field = 'automotive' | 'plumbing';
type Locale = 'en' | 'ar';

type StepOrOrderBlock = Extract<
  LessonContent['blocks'][number],
  { type: 'steps' | 'order' }
>;

type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;

function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
  const file = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
  return lessonContentSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
}

function orderBlock(content: LessonContent): StepOrOrderBlock {
  const block = content.blocks.find(
    (item): item is StepOrOrderBlock =>
      item.type === 'steps' || item.type === 'order',
  );
  if (!block) throw new Error('Expected a steps or order block.');
  return block;
}

function stepBrief(content: LessonContent, step: number): string {
  const picture = (orderBlock(content).pictures ?? []).find(
    (entry) => entry.step === step,
  );
  if (!picture) throw new Error(`Expected a picture on step ${step}.`);
  return picture.picture.brief;
}

function imageBrief(content: LessonContent, index: number): string {
  const images = content.blocks.filter(
    (block): block is ImageBlock => block.type === 'image',
  );
  const image = images[index];
  if (!image) throw new Error(`Expected image block ${index}.`);
  return image.picture.brief;
}

describe('fresh task 65 picture rule coverage on uncovered lessons', () => {
  it('shows brake set, chocks, gloves and eye protection when cracking wheel nuts on the ground', () => {
    const en = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'en'), 1);
    const ar = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'ar'), 1);

    expect(en, `English step 1 brief: ${en}`).toMatch(/gloved hands/i);
    expect(en, `English step 1 brief: ${en}`).toMatch(/wheel brace/i);
    expect(en, `English step 1 brief: ${en}`).toMatch(/level ground/i);
    expect(en, `English step 1 brief: ${en}`).toMatch(/parking brake set/i);
    expect(en, `English step 1 brief: ${en}`).toMatch(/chocks visible/i);
    expect(en, `English step 1 brief: ${en}`).toMatch(/safety glasses/i);

    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/قفاز/u);
    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/مفتاح عجلات/u);
    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/أرض مستوية/u);
    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/مكبح اليد مشدود/u);
    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/المصدات/u);
    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/نظارات واقية/u);
  });

  it('shows the raised wheel-change car on an axle stand with jack lowered and the person outside the arch', () => {
    const en = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'en'), 2);
    const ar = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'ar'), 2);

    expect(en, `English step 2 brief: ${en}`).toMatch(/rated axle stand/i);
    expect(en, `English step 2 brief: ${en}`).toMatch(/jack lowered clear/i);
    expect(en, `English step 2 brief: ${en}`).toMatch(/chocked opposite wheel/i);
    expect(en, `English step 2 brief: ${en}`).toMatch(/outside the arch/i);
    expect(en, `English step 2 brief: ${en}`).toMatch(/safety glasses/i);
    expect(en, `English step 2 brief: ${en}`).toMatch(/sturdy shoes/i);

    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/حامل محور/u);
    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/الرافعة منزلة/u);
    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/بمصد/u);
    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/خارج قوس العجلة/u);
    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/نظارات واقية/u);
    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/حذاء متين/u);
  });

  it('keeps the raised-car axle-stand workshop picture on dry level concrete with glasses and closed shoes', () => {
    const en = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'en'), 1);
    const ar = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'ar'), 1);

    expect(en, `English axle-stand brief: ${en}`).toMatch(/jack lowered clear/i);
    expect(en, `English axle-stand brief: ${en}`).toMatch(/safety glasses/i);
    expect(en, `English axle-stand brief: ${en}`).toMatch(/closed shoes/i);
    expect(en, `English axle-stand brief: ${en}`).toMatch(/dry level concrete/i);

    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/الرافعة منزلة/u);
    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/نظارات واقية/u);
    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/حذاء مغلق/u);
    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/خرسانة جافة ومستوية/u);
  });

  it('shows glasses and gloves with no tools touching terminals in both chassis earth pictures', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-chassis-ground-connections', locale);
      const step2 = stepBrief(content, 2);
      const step3 = stepBrief(content, 3);
      if (locale === 'en') {
        expect(step2).toMatch(/gloved hand/i);
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/cold engine bay/i);
        expect(step2).toMatch(/no tools touching terminals/i);
        expect(step3).toMatch(/gloved hand/i);
        expect(step3).toMatch(/safety glasses/i);
        expect(step3).toMatch(/cold engine/i);
        expect(step3).toMatch(/no tools/i);
      } else {
        for (const brief of [step2, step3]) {
          expect(brief).toMatch(/قفاز/u);
          expect(brief).toMatch(/نظارات واقية/u);
          expect(brief).toMatch(/بارد/u);
          expect(brief).toMatch(/دون أدوات/u);
        }
      }
    }
  });

  it('keeps cooling-system pictures on a cold engine with the pressure cap closed and gloves for hose checks', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-cooling-system-health', locale);
      const step1 = stepBrief(content, 1);
      const step2 = stepBrief(content, 2);
      if (locale === 'en') {
        expect(step1).toMatch(/cold engine/i);
        expect(step1).toMatch(/pressure cap untouched/i);
        expect(step1).toMatch(/safety glasses/i);
        expect(step2).toMatch(/gloved hand/i);
        expect(step2).toMatch(/torch/i);
        expect(step2).toMatch(/cold engine/i);
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/no tools/i);
      } else {
        expect(step1).toMatch(/محرك بارد/u);
        expect(step1).toMatch(/غطاء الضغط/u);
        expect(step1).toMatch(/نظارات واقية/u);
        expect(step2).toMatch(/قفاز/u);
        expect(step2).toMatch(/مصباح/u);
        expect(step2).toMatch(/بارد/u);
        expect(step2).toMatch(/نظارات واقية/u);
        expect(step2).toMatch(/دون أدوات/u);
      }
    }
  });

  it('shows torch, gloves and safety glasses for tyre inspection and never touches an embedded nail', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-tyre-inspection', locale);
      const step2 = stepBrief(content, 2);
      const step4 = stepBrief(content, 4);
      if (locale === 'en') {
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/gloves/i);
        expect(step2).toMatch(/torch/i);
        expect(step2).toMatch(/level ground/i);
        expect(step4).toMatch(/gloved hand/i);
        expect(step4).toMatch(/safety glasses/i);
        expect(step4).toMatch(/no tool touching the nail/i);
      } else {
        expect(step2).toMatch(/نظارات/u);
        expect(step2).toMatch(/قفازات/u);
        expect(step2).toMatch(/مصباح/u);
        expect(step2).toMatch(/أرض مستوية/u);
        expect(step4).toMatch(/قفاز/u);
        expect(step4).toMatch(/نظارات واقية/u);
        expect(step4).toMatch(/دون أداة/u);
      }
    }
  });

  it('shows gloves and eye protection while checking and inflating tyres from the side', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-tyre-sidewall-and-pressure', locale);
      const step2 = stepBrief(content, 2);
      const step3 = stepBrief(content, 3);
      if (locale === 'en') {
        expect(step2).toMatch(/gloved hand/i);
        expect(step2).toMatch(/gauge dial out of focus/i);
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/level ground/i);
        expect(step3).toMatch(/gloved hand/i);
        expect(step3).toMatch(/beside the tread, not above it/i);
        expect(step3).toMatch(/safety glasses/i);
      } else {
        expect(step2).toMatch(/قفاز/u);
        expect(step2).toMatch(/غير واضح/u);
        expect(step2).toMatch(/نظارات واقية/u);
        expect(step2).toMatch(/أرض مستوية/u);
        expect(step3).toMatch(/قفاز/u);
        expect(step3).toMatch(/بجانب المداس لا فوقه/u);
        expect(step3).toMatch(/نظارات واقية/u);
      }
    }
  });

  it('keeps brake inspection visual with the wheel fitted, glasses, gloves and no tools', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-brake-wear-inspection', locale);
      const step2 = stepBrief(content, 2);
      const step3 = stepBrief(content, 3);
      if (locale === 'en') {
        expect(step2).toMatch(/gloved hand/i);
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/wheel still fitted/i);
        expect(step2).toMatch(/cool parked car/i);
        expect(step3).toMatch(/gloved hand/i);
        expect(step3).toMatch(/safety glasses/i);
        expect(step3).toMatch(/no tools/i);
      } else {
        expect(step2).toMatch(/قفاز/u);
        expect(step2).toMatch(/نظارات واقية/u);
        expect(step2).toMatch(/ما زالت مركّبة/u);
        expect(step2).toMatch(/باردة/u);
        expect(step3).toMatch(/قفاز/u);
        expect(step3).toMatch(/نظارات واقية/u);
        expect(step3).toMatch(/دون أدوات/u);
      }
    }
  });

  it('shows gloves, glasses, a cold engine and care around airflow sensor wiring for air and cabin filters', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-air-cabin-filters', locale);
      const step1 = stepBrief(content, 1);
      const step4 = stepBrief(content, 4);
      if (locale === 'en') {
        expect(step1).toMatch(/gloved hands/i);
        expect(step1).toMatch(/cold engine/i);
        expect(step1).toMatch(/safety glasses/i);
        expect(step1).toMatch(/no tools near the airflow sensor wiring/i);
        expect(step4).toMatch(/gloved hands/i);
        expect(step4).toMatch(/rubber rim flat/i);
        expect(step4).toMatch(/arrow aligned with airflow/i);
        expect(step4).toMatch(/safety glasses/i);
      } else {
        expect(step1).toMatch(/قفاز/u);
        expect(step1).toMatch(/محرك بارد/u);
        expect(step1).toMatch(/نظارات واقية/u);
        expect(step1).toMatch(/دون أدوات/u);
        expect(step1).toMatch(/أسلاك حساس الهواء/u);
        expect(step4).toMatch(/قفاز/u);
        expect(step4).toMatch(/الحشية المطاطية/u);
        expect(step4).toMatch(/سهمه الصغير/u);
        expect(step4).toMatch(/نظارات واقية/u);
      }
    }
  });

  it('keeps suspension inspection outside the arch with hands clear, glasses and gloves', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-suspension-visual-check', locale);
      const step2 = stepBrief(content, 2);
      const step3 = stepBrief(content, 3);
      if (locale === 'en') {
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/gloves/i);
        expect(step2).toMatch(/torch/i);
        expect(step2).toMatch(/hands clear/i);
        expect(step2).toMatch(/no tools/i);
        expect(step3).toMatch(/gloved hand/i);
        expect(step3).toMatch(/without touching/i);
        expect(step3).toMatch(/safety glasses/i);
        expect(step3).toMatch(/engine off/i);
        expect(step3).toMatch(/level ground/i);
      } else {
        expect(step2).toMatch(/نظارات/u);
        expect(step2).toMatch(/قفازات/u);
        expect(step2).toMatch(/مصباح/u);
        expect(step2).toMatch(/يداه بعيدتان/u);
        expect(step2).toMatch(/دون أدوات/u);
        expect(step3).toMatch(/قفاز/u);
        expect(step3).toMatch(/دون لمس/u);
        expect(step3).toMatch(/نظارات واقية/u);
        expect(step3).toMatch(/المحرك مطفأ/u);
        expect(step3).toMatch(/الأرض مستوية/u);
      }
    }
  });

  it('shows gloves and safety glasses for intake checks and keeps the cardboard leak check outside the car', () => {
    for (const locale of ['en', 'ar'] as const) {
      const intake = readLesson('automotive', 'auto-fuel-air-exhaust-path', locale);
      const intakeStep1 = stepBrief(intake, 1);
      const intakeStep2 = stepBrief(intake, 2);
      const leaks = readLesson('automotive', 'auto-leaks-sounds-smells', locale);
      const leakStep1 = stepBrief(leaks, 1);
      const leakStep2 = stepBrief(leaks, 2);
      if (locale === 'en') {
        expect(intakeStep1).toMatch(/safety glasses/i);
        expect(intakeStep1).toMatch(/gloves/i);
        expect(intakeStep2).toMatch(/gloved hand/i);
        expect(intakeStep2).toMatch(/without touching/i);
        expect(intakeStep2).toMatch(/safety glasses/i);
        expect(intakeStep2).toMatch(/cold engine bay/i);
        expect(intakeStep2).toMatch(/no tools/i);
        expect(leakStep1).toMatch(/gloved hand/i);
        expect(leakStep1).toMatch(/person standing outside the car/i);
        expect(leakStep1).toMatch(/no one underneath/i);
        expect(leakStep1).toMatch(/safety glasses/i);
        expect(leakStep2).toMatch(/gloved hands/i);
        expect(leakStep2).toMatch(/safety glasses/i);
      } else {
        expect(intakeStep1).toMatch(/نظارات/u);
        expect(intakeStep1).toMatch(/قفازات/u);
        expect(intakeStep2).toMatch(/قفاز/u);
        expect(intakeStep2).toMatch(/دون لمسهما/u);
        expect(intakeStep2).toMatch(/نظارات واقية/u);
        expect(intakeStep2).toMatch(/محرك باردة/u);
        expect(intakeStep2).toMatch(/دون أدوات/u);
        expect(leakStep1).toMatch(/قفاز/u);
        expect(leakStep1).toMatch(/الشخص واقف خارج السيارة/u);
        expect(leakStep1).toMatch(/لا أحد تحت السيارة/u);
        expect(leakStep1).toMatch(/نظارات واقية/u);
        expect(leakStep2).toMatch(/قفاز/u);
        expect(leakStep2).toMatch(/نظارات واقية/u);
      }
    }
  });

  it('shows dry feet in sturdy shoes with a guardrail on the roof tank base picture', () => {
    for (const locale of ['en', 'ar'] as const) {
      const brief = stepBrief(
        readLesson('plumbing', 'plumb-storage-tanks-basics', locale),
        1,
      );
      if (locale === 'en') {
        expect(brief).toMatch(/dry feet in sturdy shoes/i);
        expect(brief).toMatch(/safely on the roof/i);
        expect(brief).toMatch(/guardrail/i);
      } else {
        expect(brief).toMatch(/قدمين جافتين/u);
        expect(brief).toMatch(/حذاء متين/u);
        expect(brief).toMatch(/على السطح/u);
        expect(brief).toMatch(/درابزين/u);
      }
    }
  });

  it('photographs the gas flue from safe ground outside without a ladder', () => {
    for (const locale of ['en', 'ar'] as const) {
      const brief = stepBrief(
        readLesson('plumbing', 'plumb-gas-vs-electric-care', locale),
        1,
      );
      if (locale === 'en') {
        expect(brief).toMatch(/safe ground outside/i);
        expect(brief).toMatch(/dry hand/i);
        expect(brief).toMatch(/phone/i);
        expect(brief).toMatch(/no ladder/i);
      } else {
        expect(brief).toMatch(/أرض آمنة في الخارج/u);
        expect(brief).toMatch(/يد جافة/u);
        expect(brief).toMatch(/هاتف/u);
        expect(brief).toMatch(/دون سلم/u);
      }
    }
  });

  it('shows clean hands, a bucket and food-grade grease in the filter cartridge hygiene pictures', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('plumbing', 'plumb-sediment-carbon-cartridges', locale);
      const step2 = stepBrief(content, 2);
      const step3 = stepBrief(content, 3);
      if (locale === 'en') {
        expect(step2).toMatch(/dry hand/i);
        expect(step2).toMatch(/bucket/i);
        expect(step2).toMatch(/towel/i);
        expect(step3).toMatch(/dry hand/i);
        expect(step3).toMatch(/clean O-ring/i);
        expect(step3).toMatch(/food-grade grease/i);
      } else {
        expect(step2).toMatch(/يد جافة/u);
        expect(step2).toMatch(/دلو/u);
        expect(step2).toMatch(/منشفة/u);
        expect(step3).toMatch(/يد جافة/u);
        expect(step3).toMatch(/حلقة إحكام نظيفة/u);
        expect(step3).toMatch(/شحم سيليكون غذائي/u);
      }
    }
  });
});
