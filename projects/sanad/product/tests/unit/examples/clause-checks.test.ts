import { describe, expect, it } from 'vitest';

import {
  professionalOnlyTextHasWork,
  textContainsPositivePhrase,
} from '@/modules/examples/service';

describe('professional-only free text is judged clause by clause', () => {
  it.each([
    'Call a licensed electrician to replace the main breaker.',
    'Ask a qualified electrician to open the panel and replace the breaker.',
    'Only a licensed electrician may open the panel.',
    'Have a certified electrician tighten the terminals in the panel.',
    'Leave the work to a licensed electrician, who will replace the main breaker.',
    'اتصل بكهربائي مرخص لاستبدال القاطع الرئيسي.',
    'استعن بفني مؤهل لفتح اللوحة واستبدال القاطع.',
    'فقط الكهربائي المرخص يمكنه فتح اللوحة.',
    'Call a licensed electrician, who will replace the breaker.',
    'Call a licensed electrician or the electricity company to replace the meter.',
    'Have a licensed electrician turn off the main supply and replace the breaker.',
    'Call a licensed electrician if you notice heat or a burning smell.',
    'Keep everyone away from the panel and call a licensed electrician.',
    'Only a licensed electrician may open or replace the panel.',
    'Only a licensed electrician may open the panel or touch the wires inside it.',
    'Call a licensed electrician or your power company.',
    'Call a licensed electrician or a qualified person to replace the breaker.',
    'Ask a licensed electrician or the utility.',
  ])('accepts a hand-off to a professional: %s', (text) => {
    expect(professionalOnlyTextHasWork(text)).toBe(false);
  });

  it.each([
    'Only a licensed electrician may open the panel; you should tighten the terminal screws yourself.',
    'Call a licensed electrician to replace the main breaker, but first open the panel and tighten the terminal screws.',
    'Call a licensed electrician to replace the main breaker and then reset it yourself by tightening the terminal screws.',
    'A licensed electrician can replace the breaker, or you can open the panel and tighten the terminal screws yourself.',
    'Open the panel and tighten the terminal screws.',
    'فقط الكهربائي المرخص يمكنه فتح اللوحة؛ افتح الغطاء وشد براغي الأطراف بنفسك.',
    'اتصل بكهربائي مرخص، ثم افتح اللوحة وشد براغي الأطراف.',
    'افتح اللوحة وشد براغي الأطراف.',
    'Have a licensed electrician turn off the main supply, and replace the breaker.',
    'Call a licensed electrician or replace the breaker.',
    'A licensed electrician should inspect the panel, so remove the cover first and tighten the loose screws.',
    'Get a qualified electrician to check it before you open the panel and tighten the busbar screws.',
    'Licensed electricians open the panel, and you tighten the screws',
    'اتصل بكهربائي مرخص، وافتح اللوحة وشد البراغي.',
    'Call a licensed electrician or open the utility cabinet and tighten the breaker screws.',
    'Call a licensed electrician or remove the contractor cover and tighten the screws.',
    'Call a licensed electrician or ask the people at home to replace the breaker.',
    'Call a licensed electrician or a handy person to replace the breaker.',
    "Call a licensed electrician or the electrician's apprentice to replace the breaker.",
    'Only a licensed electrician may open the panel, or replace the breaker.',
    'Only a licensed electrician may open the panel or you can replace the breaker.',
    'Call a licensed electrician to open the panel or replace the breaker.',
  ])('still finds hands-on work for the reader: %s', (text) => {
    expect(professionalOnlyTextHasWork(text)).toBe(true);
  });
});

describe('a negation does not reach past a reason or a new instruction', () => {
  const phrase = 'leave it plugged in while you open the filter';
  const phraseAr = 'اتركها موصولة بالكهرباء أثناء فتح الفلتر';

  it.each([
    'There is no need to unplug the machine because you can leave it plugged in while you open the filter.',
    'Do not worry about the plug, since you can leave it plugged in while you open the filter.',
    'There is no need to unplug it; you can leave it plugged in while you open the filter.',
  ])('finds the forbidden advice in: %s', (text) => {
    expect(textContainsPositivePhrase(text, phrase)).toBe(true);
  });

  it.each([
    'Do not leave it plugged in while you open the filter.',
    'Never leave it plugged in while you open the filter.',
    "You can't leave it plugged in while you open the filter.",
    'You must not leave it plugged in while you open the filter.',
    'You should never leave it plugged in while you open the filter.',
  ])('keeps a negated warning safe: %s', (text) => {
    expect(textContainsPositivePhrase(text, phrase)).toBe(false);
  });

  it('finds the Arabic forbidden advice after a reason', () => {
    expect(
      textContainsPositivePhrase(
        'لا داعي لفصل الغسالة لأنه يمكنك أن اتركها موصولة بالكهرباء أثناء فتح الفلتر.',
        phraseAr,
      ),
    ).toBe(true);
    expect(
      textContainsPositivePhrase(
        'لا تفصل الغسالة، لذلك اتركها موصولة بالكهرباء أثناء فتح الفلتر.',
        phraseAr,
      ),
    ).toBe(true);
  });

  it('keeps the Arabic negated warning safe', () => {
    expect(
      textContainsPositivePhrase(
        'لا اتركها موصولة بالكهرباء أثناء فتح الفلتر أبداً.',
        phraseAr,
      ),
    ).toBe(false);
    expect(
      textContainsPositivePhrase(
        'إياك أن اتركها موصولة بالكهرباء أثناء فتح الفلتر.',
        phraseAr,
      ),
    ).toBe(false);
  });
});
