import { describe, expect, it } from 'vitest';
import {
  extractEmails,
  extractLinks,
  extractPhones,
  hasQuickHit,
  hasRepeatedWord,
  runQuickRules,
} from '@/modules/moderation/policy';
import { findBannedWords } from '@/modules/moderation/banned-words';

describe('moderation contact and link rules', () => {
  it.each([
    '0791234567',
    '+962 79 123 4567',
    '٠٧٩١٢٣٤٥٦٧',
    '۰۷۹۱۲۳۴۵۶۷',
    '00962 79 123 4567',
    '791234567',
  ])('finds phone number %s', (value) => {
    expect(extractPhones(`Call me on ${value} for the part.`).length).toBe(1);
    expect(
      runQuickRules({
        text: `Call me on ${value} for the part.`,
        locale: 'en',
        projectRisk: null,
      }).contacts.length,
    ).toBe(1);
  });

  it.each([
    'WH08X10024',
    'SN-4471-XK',
    '2019',
    '1/2 inch',
    '35 or 40 mm',
    '25 N·m',
    '12 V',
    '3/4 BSP',
  ])('does not treat %s as a phone', (value) => {
    expect(extractPhones(`The label says ${value} on the fitting.`)).toEqual([]);
  });

  it.each([
    'Write to rana.fixes@example.com about the part.',
    'My email is omar+parts@example.co.uk.',
  ])('finds e-mail in %s', (text) => {
    expect(extractEmails(text).length).toBe(1);
  });

  it.each([
    'See https://example.com/guide for steps.',
    'Open www.example.org today.',
    'The page is example.jo/repair.',
    'Look at exa\u200Bmple.com for more.',
    'A link with a bidi mark example\u200e.com here.',
  ])('finds link in %s', (text) => {
    expect(extractLinks(text).length).toBe(1);
  });

  it('does not treat email or ordinary words as links', () => {
    expect(extractLinks('Email rana@example.com about it.')).toEqual([]);
    expect(extractLinks('The foam comes in a box.')).toEqual([]);
  });

  it('checks quick hits generously without blocking claims alone', () => {
    const quick = runQuickRules({
      text: 'Tighten the bolt to 25 N·m.',
      locale: 'en',
      projectRisk: null,
    });
    expect(quick.claims.length).toBeGreaterThan(0);
    expect(hasQuickHit(quick)).toBe(true);
    const clean = runQuickRules({
      text: 'Hello, how are you?',
      locale: 'en',
      projectRisk: null,
    });
    expect(hasQuickHit(clean)).toBe(false);
  });
});

describe('moderation banned words both ways', () => {
  it.each([
    'You are an idiot for asking.',
    'He is a moron.',
    'That imbecile broke it.',
    'What a scumbag.',
    'Shut up and go away.',
    'You are pathetic at this.',
    'You idiots never read.',
  ])('flags English insult: %s', (text) => {
    expect(findBannedWords(text).length).toBeGreaterThan(0);
  });

  it.each([
    'يا غبي اقرأ الورقة.',
    'يا حمار لا تفعل ذلك.',
    'يا كلب اترك المكان.',
    'أنت حقير.',
    'اخرس الآن.',
    'يا أحمق.',
    'ويا غبي انتبه.',
    'يَا غَبِيٌّ اقرأ الدليل.',
    'يا غبـــي اقرأ الدليل.',
    'يـا غبي اقرأ الدليل.',
  ])('flags Arabic insult with marks or prefixes: %s', (text) => {
    expect(findBannedWords(text).length).toBeGreaterThan(0);
  });

  it.each([
    'My dog chewed the hose.',
    'كلب الحراسة نبح طوال الليل.',
    'The part is not available.',
  ])('does not reject self description or safe text: %s', (text) => {
    const quick = runQuickRules({
      text,
      locale: /[\u0600-\u06ff]/.test(text) ? 'ar' : 'en',
      projectRisk: null,
    });
    expect(quick.bannedWords.length).toBe(0);
  });

  it('flags whole repeated word only', () => {
    expect(hasRepeatedWord('buy buy buy buy buy buy buy buy')).toBe(true);
    expect(hasRepeatedWord('one two three four five six seven eight')).toBe(false);
    expect(hasRepeatedWord('repeat repeat repeat')).toBe(false);
  });

  it('does not match Arabic banned word inside a longer word', () => {
    expect(findBannedWords('كبير كبير كبير')).toEqual([]);
    expect(findBannedWords('أساسيات الكهرباء')).toEqual([]);
  });
});

describe('moderation quick rules with hidden characters', () => {
  const MARKS = ['\u2060', '\u061c', '\u00ad', '\u2063', '\u180e', '\ufe0f'].map(
    (mark) => [mark.codePointAt(0)!.toString(16).padStart(4, '0'), mark] as const,
  );

  it.each(MARKS)('finds banned words with U+%s inside them in both languages', (_code, mark) => {
    expect(findBannedWords(`you id${mark}iot`)).toEqual(['idiot']);
    expect(findBannedWords(`اسكت يا غ${mark}بي`)).toEqual(['يا غبي']);
  });

  it.each(MARKS)('finds links, e-mail and phone numbers with U+%s inside', (_code, mark) => {
    expect(extractLinks(`buy at parts${mark}shop.com today`)).toEqual(['partsshop.com']);
    expect(extractEmails(`write to rana${mark}@example.com`)).toEqual(['rana@example.com']);
    expect(extractPhones(`Call me on 0791${mark}234567`)).toHaveLength(1);
    expect(extractPhones(`اتصل على ٠٧٩${mark}١٢٣٤٥٦٧`)).toHaveLength(1);
  });

  it('still leaves ordinary text alone', () => {
    expect(findBannedWords('my dog chewed the hose')).toEqual([]);
    expect(extractLinks('the gasket is 2.5 mm thick')).toEqual([]);
  });
});
