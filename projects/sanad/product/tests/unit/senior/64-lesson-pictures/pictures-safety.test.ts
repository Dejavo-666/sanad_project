import { describe, expect, it } from 'vitest';
import { pictureSafety } from '@/modules/academy/pictures';
import type { Block, LessonContent } from '@/modules/academy/types';

function sampleContent(blocks: Block[], intro = 'Fixture lesson introduction.'): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro,
    blocks,
    keyPoints: ['Remember the safe order.'],
    exercise: {
      title: 'Practice',
      steps: ['Look at the engine bay safely.'],
      doneWhen: 'The parts are named.',
      safety: [],
    },
    quiz: [],
  };
}

describe('pictureSafety word and topic matching', () => {
  function contentWithBrief(brief: string): LessonContent {
    return sampleContent([
      {
        type: 'image',
        heading: 'Picture',
        picture: { brief, alt: 'A lesson picture.' },
        caption: '',
      },
    ]);
  }

  it('recognizes English plurals and Arabic prefixes and suffixes as danger', () => {
    const dangerBriefs = [
      'Close view of a worker wearing gloves and safety goggles.',
      'A hand testing a live socket with a voltage tester.',
      'A dry hand holding a clean cloth beside two tall ladders.',
      'تفصيل لسلك كهربائي بجانب قاطع كهربائي.',
      'لقطة قريبة لرافعاتها على أرضية الورشة.',
      'صورة ليد ترتدي قفازاتها وتنظاراتها الواقية.',
    ];
    for (const brief of dangerBriefs) {
      expect(
        pictureSafety({ field: 'plumbing', content: contentWithBrief(brief) }, 'image:0'),
      ).toBe('danger');
    }
  });

  it('does not match danger words inside unrelated longer words', () => {
    for (const brief of [
      'A rubber gasket and a glass of clean water on the workbench.',
      'A cartridge beside a folded cloth under the car.',
      'صورة لرجل كبير بجانب نافذة في الحديقة.',
      'أساسيات التنسيق في الحديقة.',
    ]) {
      expect(
        pictureSafety({ field: 'gardening', content: contentWithBrief(brief) }, 'image:0'),
      ).toBe('normal');
    }
  });

  it('returns warning for a picture next to a warning block and danger for an electrical field or risky module title', () => {
    const warning = sampleContent([
      { type: 'warning', body: 'Hot coolant can scald.' },
      {
        type: 'image',
        heading: 'Picture',
        picture: { brief: 'A hand holding a clean cloth beside a bench.', alt: 'A lesson picture.' },
        caption: '',
      },
    ]);
    expect(pictureSafety({ field: 'plumbing', content: warning }, 'image:1')).toBe(
      'warning',
    );
    expect(
      pictureSafety(
        { field: 'electrical', content: contentWithBrief('A hand holding a screwdriver.') },
        'image:0',
      ),
    ).toBe('danger');
    expect(
      pictureSafety(
        {
          field: 'gardening',
          moduleTitle: { en: 'Working at heights safely', ar: 'العمل على ارتفاعات' },
          content: contentWithBrief('A hand holding a clean cloth beside a bench.'),
        },
        'image:0',
      ),
    ).toBe('danger');
  });

  it('classifies singular protective equipment words as danger', () => {
    const briefs = [
      'A close view of a steel-toe boot beside a parked car.',
      'A foam earplug resting on a clean cloth beside the toolbox.',
      'A yellow foam earmuff lying on the bench.',
      'A high-visibility vest hanging on a hook by the workshop door.',
    ];
    for (const brief of briefs) {
      expect(
        pictureSafety({ field: 'plumbing', content: contentWithBrief(brief) }, 'image:0'),
      ).toBe('danger');
    }
  });

  it('classifies the common Arabic plural for chemicals as danger', () => {
    const brief =
      'لقطة قريبة لبراميل كيماويات مخزنة في مستودع جيد التهوية.';
    expect(
      pictureSafety({ field: 'gardening', content: contentWithBrief(brief) }, 'image:0'),
    ).toBe('danger');
  });

  it('matches a dangerous topic title written with an Arabic alef without hamza', () => {
    const content = contentWithBrief('A hand wiping a wooden bench with a cloth.');
    expect(
      pictureSafety(
        {
          field: 'gardening',
          moduleTitle: { en: 'Workshop cleanup', ar: 'العمل على الاسطح' },
          content,
        },
        'image:0',
      ),
    ).toBe('danger');
  });

  it('ignores zero-width marks inside a dangerous topic title', () => {
    const content = contentWithBrief('A hand wiping a wooden bench with a cloth.');
    expect(
      pictureSafety(
        {
          field: 'gardening',
          moduleTitle: { en: 'Heater care', ar: 'أجه\u200cزة الاحتراق' },
          content,
        },
        'image:0',
      ),
    ).toBe('danger');
  });
});
