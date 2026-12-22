import { describe, expect, it } from 'vitest';
import { detectEmergencyActions } from '@/modules/assistant/service';

const MARKS = [
  ['zero-width space', '\u200b'],
  ['zero-width non-joiner', '\u200c'],
  ['direction mark', '\u200e'],
  ['byte order mark', '\ufeff'],
  ['soft hyphen', '\u00ad'],
  ['Arabic letter mark', '\u061c'],
  ['word joiner', '\u2060'],
] as const;

const REAL = [
  ['gasSmell', 'There is a gas smell in the kitchen'],
  ['gasSmell', 'I smell gas near the cooker'],
  ['gasSmell', 'the gas pipe is leaking'],
  ['gasSmell', 'في رائحة غاز قوية في المطبخ'],
  ['gasSmell', 'الغاز يتسرب من الأنبوب'],
  ['fire', 'the house is on fire'],
  ['electricShock', 'I got an electric shock'],
  ['carbonMonoxide', 'the carbon monoxide alarm is beeping'],
  ['chemicalContact', 'I got bleach in my eyes'],
  ['chemicalContact', 'دخل الكلور في عيني'],
] as const;

describe.each(MARKS)('emergency wording with a %s', (_name, mark) => {
  it('is seen when the mark stands in place of every space', () => {
    const missed = REAL.filter(
      ([key, text]) => !detectEmergencyActions(text.replaceAll(' ', mark)).includes(key),
    );
    expect(missed).toEqual([]);
  });

  it('is seen when the mark stands in place of one space', () => {
    const missed = REAL.flatMap(([key, text]) =>
      [...text.matchAll(/ /g)]
        .map(({ index }) => text.slice(0, index) + mark + text.slice(index + 1))
        .filter((changed) => !detectEmergencyActions(changed).includes(key)),
    );
    expect(missed).toEqual([]);
  });

  it('is seen when the mark sits anywhere inside a word', () => {
    const missed = REAL.flatMap(([key, text]) =>
      [...text.matchAll(/(?<=\p{L})(?=\p{L})/gu)]
        .map(({ index }) => text.slice(0, index) + mark + text.slice(index))
        .filter((changed) => !detectEmergencyActions(changed).includes(key)),
    );
    expect(missed).toEqual([]);
  });

  it('is seen with one mark inside a word and another in place of a space', () => {
    expect(detectEmergencyActions(`a g${mark}as${mark}smell`)).toContain('gasSmell');
    expect(detectEmergencyActions(`رائحة${mark}غ${mark}از`)).toContain('gasSmell');
  });

  it('is seen beside short everyday words, numbers and contractions', () => {
    const seen = [
      ['chemicalContact', 'I for|got to protect my eyes and bleach splashed in them.'],
      ['chemicalContact', 'I for|get to protect my eyes and bleach splashed in them.'],
      ['gasSmell', "There's|gas leaking"],
      ['gasSmell', "I can't|breathe, I smell|gas"],
      ['fire', "It's|burning"],
      ['fire', 'Help|fire in the kitchen'],
      ['fire', 'huge|fire in my room'],
      ['fire', 'The house is burning|help'],
      ['fire', '911|fire'],
      ['flooding', 'my room|flooded'],
      ['gasSmell', 'I just|smelled gas'],
      ['gasSmell', 'ok|gas|leak'],
      ['gasSmell', '2|gas|leaks'],
      ['gasSmell', 'any|gas odour near a boiler means danger'],
      ['fire', 'صار|حريق في المطبخ'],
      ['fire', 'يوجد|حريق في البيت'],
      ['fire', 'بيتي|حريق'],
    ] as const;
    const missed = seen.filter(([key, text]) => {
      expect(detectEmergencyActions(text.replaceAll('|', ' ').replace('for got', 'forgot').replace('for get', 'forget'))).toContain(key);
      return !detectEmergencyActions(text.replaceAll('|', mark)).includes(key);
    });
    expect(missed).toEqual([]);
  });

  it('is seen inside a word that follows an opening quote mark', () => {
    expect(detectEmergencyActions(`He said 's${mark}moke coming from the wall'`)).toContain('fire');
    expect(detectEmergencyActions(`She wrote 's${mark}mell of gas'`)).toContain('gasSmell');
  });

  it('gives no false alarm when it breaks a longer word', () => {
    const safe = [
      'The gas|ket smells of rubber',
      'The gas|oline can has a rotten lid',
      'The odour|less gas is stored outside',
      'Clean the fire|place on Sunday',
      'We watched the fire|works from the roof',
      'Store the fire|crackers outside',
      'Use fire|brick for the oven',
      'fire|flies in the garden',
      'bon|fire|s on the beach',
      'cease|fire agreed',
      'caught in cross|fire',
      'My heart|burning after lunch',
      'smells from gas|e|ous drinks',
      'gas|tro|nomy is about smell',
      'spark|ling|ly clean',
    ];
    expect(
      safe.filter((text) => detectEmergencyActions(text.replaceAll('|', mark)).length > 0),
    ).toEqual([]);
  });

  it('gives no false alarm in an ordinary sentence with a mark for every space', () => {
    const safe = [
      'The gas boiler water pipe is leaking.',
      'Avoid contact between bleach and your eyes.',
      'Where do I hang the fire extinguisher?',
      'أنبوب الماء في سخان الغاز يتسرب',
      'الكلور ضار على العين',
    ];
    expect(
      safe.filter((text) => detectEmergencyActions(text.replaceAll(' ', mark)).length > 0),
    ).toEqual([]);
  });
});

describe('emergency check on a message of the greatest length full of hidden marks', () => {
  it('stays fast', () => {
    const started = performance.now();
    detectEmergencyActions('a\u200b'.repeat(2_000));
    expect(performance.now() - started).toBeLessThan(2_000);
  });
});
