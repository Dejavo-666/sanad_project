import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LessonContent } from '@/modules/academy/types';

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
  return JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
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

describe('senior task 65 picture rule and safety details', () => {
  it('names wheel chocks and parking brake in the raised-car axle-stand picture in both languages', () => {
    const en = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'en'), 1);
    const ar = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'ar'), 1);

    expect(en, `English axle-stand brief: ${en}`).toMatch(/chocks?/i);
    expect(en, `English axle-stand brief: ${en}`).toMatch(/parking brake|handbrake/i);
    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/مصد|مصدات/u);
    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/مكبح/u);
  });

  it('shows gloved hands rather than bare dry hands when tightening the toilet seat screw', () => {
    const en = stepBrief(
      readLesson('plumbing', 'plumb-toilet-seat-seal-care', 'en'),
      3,
    );
    const ar = stepBrief(
      readLesson('plumbing', 'plumb-toilet-seat-seal-care', 'ar'),
      3,
    );

    expect(en, `English step 3 brief: ${en}`).toMatch(/glov/i);
    expect(en, `English step 3 brief: ${en}`).not.toMatch(/\bdry hands?\b/i);
    expect(ar, `Arabic step 3 brief: ${ar}`).toMatch(/قفاز/u);
    expect(ar, `Arabic step 3 brief: ${ar}`).not.toMatch(/يد جافة|يدين جافتين/u);
  });

  it('keeps gloves and eye protection visible when refitting and testing the sink trap', () => {
    const en = stepBrief(
      readLesson('plumbing', 'plumb-clearing-sink-trap', 'en'),
      4,
    );
    const ar = stepBrief(
      readLesson('plumbing', 'plumb-clearing-sink-trap', 'ar'),
      4,
    );

    expect(en, `English step 4 brief: ${en}`).toMatch(/glov/i);
    expect(en, `English step 4 brief: ${en}`).toMatch(/safety glasses|eye protection/i);
    expect(ar, `Arabic step 4 brief: ${ar}`).toMatch(/قفاز/u);
    expect(ar, `Arabic step 4 brief: ${ar}`).toMatch(/نظار|وقاية/u);
  });

  it('shows protective gloves when loosening a fastener in the hand-tools lesson', () => {
    const en = stepBrief(
      readLesson('automotive', 'auto-basic-hand-tools-fasteners', 'en'),
      2,
    );
    const ar = stepBrief(
      readLesson('automotive', 'auto-basic-hand-tools-fasteners', 'ar'),
      2,
    );

    expect(en, `English step 2 brief: ${en}`).toMatch(/glov/i);
    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/قفاز/u);
  });

  it('shows safety glasses and gloves and connects the final jump clamp to the engine earth point', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-battery-care', locale);
      const step2 = stepBrief(content, 2);
      const step4 = stepBrief(content, 4);
      if (locale === 'en') {
        expect(step2).toMatch(/gloved/i);
        expect(step2).toMatch(/safety glasses/i);
        expect(step2).toMatch(/unpainted metal|engine bracket/i);
        expect(step2).toMatch(/away from the dead battery/i);
        expect(step4).toMatch(/gloved/i);
        expect(step4).toMatch(/safety glasses/i);
        expect(step4).toMatch(/earth point/i);
      } else {
        expect(step2).toMatch(/قفاز/u);
        expect(step2).toMatch(/نظارات واقية/u);
        expect(step2).toMatch(/دعامة محرك/u);
        expect(step2).toMatch(/بعيدًا عن البطارية/u);
        expect(step4).toMatch(/قفاز/u);
        expect(step4).toMatch(/نظارات واقية/u);
        expect(step4).toMatch(/نقطة تأريض/u);
      }
    }
  });

  it('keeps hands and tools clear of orange high-voltage and yellow SRS cables', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-high-risk-systems-awareness', locale);
      const step0 = stepBrief(content, 0);
      const step1 = stepBrief(content, 1);
      if (locale === 'en') {
        expect(step0).toMatch(/empty hands/i);
        expect(step0).toMatch(/no tools/i);
        expect(step0).toMatch(/orange/i);
        expect(step1).toMatch(/gloved/i);
        expect(step1).toMatch(/away/i);
        expect(step1).toMatch(/no probe or tool/i);
      } else {
        expect(step0).toMatch(/يداه فارغتان/u);
        expect(step0).toMatch(/لا أدوات/u);
        expect(step0).toMatch(/برتقالي/u);
        expect(step1).toMatch(/قفاز/u);
        expect(step1).toMatch(/بعيدًا/u);
        expect(step1).toMatch(/مجس أو أداة/u);
      }
    }
  });

  it('shows rated axle stands and chocked wheels when an oil service picture shows the underside of a raised car', () => {
    for (const locale of ['en', 'ar'] as const) {
      const brief = stepBrief(
        readLesson('automotive', 'auto-oil-service-principles', locale),
        2,
      );
      if (locale === 'en') {
        expect(brief).toMatch(/axle stands/i);
        expect(brief).toMatch(/chocked wheels/i);
        expect(brief).toMatch(/gloved/i);
        expect(brief).toMatch(/safety glasses/i);
      } else {
        expect(brief).toMatch(/حوامل محور/u);
        expect(brief).toMatch(/مصدات/u);
        expect(brief).toMatch(/قفاز/u);
        expect(brief).toMatch(/نظارات واقية/u);
      }
    }
  });

  it('shows only the metal base being gripped for the halogen bulb and lights switched off', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('automotive', 'auto-bulb-lens-replacement', locale);
      const step3 = stepBrief(content, 3);
      const step4 = stepBrief(content, 4);
      if (locale === 'en') {
        expect(step3).toMatch(/gloved/i);
        expect(step3).toMatch(/by its metal base only/i);
        expect(step3).toMatch(/lights off/i);
        expect(step4).toMatch(/gloved/i);
        expect(step4).toMatch(/lights off/i);
      } else {
        expect(step3).toMatch(/قفاز/u);
        expect(step3).toMatch(/قاعدتها المعدنية فقط/u);
        expect(step3).toMatch(/الأنوار مغلقة/u);
        expect(step4).toMatch(/قفاز/u);
        expect(step4).toMatch(/الأنوار مغلقة/u);
      }
    }
  });

  it('keeps the gas heater emergency pictures dry, away from switches, and outdoors', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('plumbing', 'plumb-gas-heater-isolation', locale);
      const step1 = stepBrief(content, 1);
      const step4 = stepBrief(content, 4);
      if (locale === 'en') {
        expect(step1).toMatch(/dry hand/i);
        expect(step1).toMatch(/closed position/i);
        expect(step1).toMatch(/no electrical switches nearby/i);
        expect(step4).toMatch(/outdoors/i);
        expect(step4).toMatch(/safe distance/i);
      } else {
        expect(step1).toMatch(/يد جافة/u);
        expect(step1).toMatch(/وضع الإغلاق/u);
        expect(step1).toMatch(/بلا مفاتيح كهربائية/u);
        expect(step4).toMatch(/الهواء الطلق/u);
        expect(step4).toMatch(/مسافة آمنة/u);
      }
    }
  });

  it('keeps the carbon monoxide evacuation pictures leaving into fresh air and calling for help outdoors', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('plumbing', 'plumb-gas-flue-ventilation', locale);
      const step1 = stepBrief(content, 1);
      const step4 = stepBrief(content, 4);
      if (locale === 'en') {
        expect(step1).toMatch(/fresh outdoor air/i);
        expect(step1).toMatch(/carbon monoxide alarm/i);
        expect(step4).toMatch(/well away from a house/i);
        expect(step4).toMatch(/phone/i);
      } else {
        expect(step1).toMatch(/الهواء الطلق/u);
        expect(step1).toMatch(/أول أكسيد الكربون/u);
        expect(step4).toMatch(/بعيداً عن المنزل/u);
        expect(step4).toMatch(/هاتفه/u);
      }
    }
  });

  it('keeps the pilot-light and no-touch boundary pictures free of probes or touching hands', () => {
    for (const locale of ['en', 'ar'] as const) {
      const content = readLesson('plumbing', 'plumb-water-heater-types', locale);
      const step1 = stepBrief(content, 1);
      if (locale === 'en') {
        expect(step1).toMatch(/without touching/i);
        expect(step1).toMatch(/dry hand/i);
      } else {
        expect(step1).toMatch(/دون لمس/u);
        expect(step1).toMatch(/يد جافة/u);
      }
    }
  });
});
