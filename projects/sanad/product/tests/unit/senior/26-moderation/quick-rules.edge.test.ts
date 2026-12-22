import { describe, expect, it } from 'vitest';
import {
  extractEmails,
  extractLinks,
  extractPhones,
  hasQuickHit,
  hasRepeatedWord,
  runQuickRules,
  type QuickRulesInput,
} from '@/modules/moderation/policy';
import { findBannedWords } from '@/modules/moderation/banned-words';

function quick(text: string, extra: Partial<QuickRulesInput> = {}) {
  return runQuickRules({
    text,
    locale: 'en',
    projectRisk: null,
    ...extra,
  });
}

describe('senior moderation quick-rule edges', () => {
  it.each([
    ['Arabic-Indic with country code', 'اتصل بي على +٩٦٢ ٧٩ ١٢٣ ٤٥٦٧ اليوم'],
    ['Arabic-Indic dashed local number', '٠٧٩-١٢٣-٤٥٦٧'],
    ['Persian digits with spaces', '۰۷۹ ۱۲۳ ۴۵۶۷'],
    ['double zero international', '00962-79-123-4567'],
    ['tab-separated local number', '079\t123\t4567'],
    ['full-width digits', '０７９１２３４５６７'],
  ])('finds a phone number written with %s', (_name, text) => {
    expect(extractPhones(text)).toHaveLength(1);
    expect(quick(text).contacts).toHaveLength(1);
  });

  it.each([
    ['dishwasher part number', 'The label shows WH08X10024 on the dishwasher.'],
    ['serial number', 'Serial SN-4471-XK is on the plate.'],
    ['torque and size range', 'Tighten to 25 N·m and use 35 or 40 mm fittings.'],
    ['fraction and voltage', 'The gap is 1/2 inch and the supply is 12 V.'],
    ['years', 'The year is 2019 and the code is 2019-2020.'],
    ['too many digits', 'The batch is 1234567890123456.'],
    ['glued to letters', 'ReferenceR0791234567X is the invoice line.'],
  ])('does not treat %s as a phone number', (_name, text) => {
    expect(extractPhones(text)).toEqual([]);
    expect(quick(text).contacts).toEqual([]);
  });

  it('finds e-mail addresses after invisible marks and full-width folding', () => {
    expect(
      extractEmails('Write to rana\u200B.fixes@example.com.'),
    ).toEqual(['rana.fixes@example.com']);
    expect(extractEmails('راسلني على ｒａｎａ＠ｅｘａｍｐｌｅ．ｃｏｍ اليوم')).toEqual([
      'rana@example.com',
    ]);
    expect(extractEmails('The foam comes in a box.')).toEqual([]);
  });

  it.each([
    ['full-width bare domain', 'Look at ｅｘａｍｐｌｅ．ｃｏｍ for the steps.'],
    ['word joiner inside domain', 'Open shop.exa\u2060mple.org now.'],
    ['Arabic letter mark inside domain', 'Read example\u061c.jo today.'],
    ['uppercase www link', 'Visit WWW.EXAMPLE.NET before you start.'],
    ['path and trailing punctuation', 'See example.com/path, then report back.'],
  ])('finds a link with %s', (_name, text) => {
    expect(extractLinks(text)).toHaveLength(1);
    expect(quick(text).links).toHaveLength(1);
  });

  it('does not treat e-mail addresses or ordinary words as links', () => {
    expect(extractLinks('Email rana@example.com about it.')).toEqual([]);
    expect(extractLinks('The foam comes in a box.')).toEqual([]);
    expect(extractLinks('Replace the mixer cartridge under the sink.')).toEqual([]);
  });

  it('flags insults even when an invisible mark splits the word', () => {
    expect(findBannedWords('You are an id\u2060iot for asking.')).not.toEqual([]);
    expect(findBannedWords('يا غ\u061cبي اقرأ الدليل.')).not.toEqual([]);
    expect(quick('You are an id\u2060iot for asking.').bannedWords).not.toEqual([]);
  });

  it.each([
    ['dog and gasket', 'My dog chewed the hose and the gasket.'],
    ['oxymoron', 'The oxymoron in the manual confused me.'],
    ['guarding dog in Arabic', 'كلب الحراسة نبح طوال الليل.'],
    ['shut upper valve', 'The shut upper valve is closed.'],
    ['cable tie', 'The cable tie holds the wires together.'],
    ['basics in Arabic', 'أساسيات الكهرباء مهمة للمبتدئ.'],
  ])('does not flag ordinary words: %s', (_name, text) => {
    expect(findBannedWords(text)).toEqual([]);
    expect(quick(text).bannedWords).toEqual([]);
  });

  it.each([
    ['Arabic attached conjunction', 'ويا غبي اقرأ الدليل.'],
    ['Arabic feminine ending', 'يا غبيه اقرأ الدليل.'],
    ['Arabic diacritics', 'يَا غَبِيٌّ اقرأ الدليل.'],
    ['Arabic tatweel', 'يا غبـــي اقرأ الدليل.'],
    ['Arabic hamza form', 'يا أحمق انتبه.'],
    ['English plural insult', 'You idiots never read the manual.'],
    ['English insult in a sentence', 'She is a moron for saying that.'],
  ])('still flags accepted banned-word forms: %s', (_name, text) => {
    expect(findBannedWords(text).length).toBeGreaterThan(0);
  });

  it('detects repeated words regardless of punctuation, case and diacritics', () => {
    expect(hasRepeatedWord('word word word word word word word')).toBe(false);
    expect(
      hasRepeatedWord('word, word, word, word, word, word, word, word'),
    ).toBe(true);
    expect(
      hasRepeatedWord(
        'اشترِ، اشترِ، اشترِ، اشترِ، اشترِ، اشترِ، اشترِ، اشترِ الآن.',
      ),
    ).toBe(true);
    expect(hasRepeatedWord('bu\u200By bu\u200By bu\u200By bu\u200By bu\u200By bu\u200By bu\u200By bu\u200By')).toBe(true);
    expect(hasRepeatedWord('   ')).toBe(false);
    expect(hasRepeatedWord('')).toBe(false);
  });

  it('matches recent text after normalising case, spacing and Arabic alef forms', () => {
    const english = quick('I changed the cartridge.', {
      recentTexts: ['  i   changed   the cartridge.  '],
    });
    expect(english.repeated).toBe(true);
    const arabic = quick('اصلحت الخلاط أمس', {
      locale: 'ar',
      recentTexts: ['أصلحت الخلاط أمس'],
    });
    expect(arabic.repeated).toBe(true);
    const different = quick('I replaced the tap washer.', {
      recentTexts: ['I changed the cartridge.'],
    });
    expect(different.repeated).toBe(false);
  });

  it('runs every quick rule on the title and body together', () => {
    const withLinkTitle = quick('Wrap thread tape clockwise.', {
      title: 'See example.com for the tape',
    });
    expect(withLinkTitle.links).toHaveLength(1);
    const withInsultTitle = quick('Here is how I fitted it.', {
      title: 'You are an idiot',
    });
    expect(withInsultTitle.bannedWords.length).toBeGreaterThan(0);
  });

  it('handles empty, whitespace, script, SQL-like, emoji and very long text', () => {
    const blank = quick('   ', { title: '   ' });
    expect(blank.safetyLevel).toBe('low');
    expect(blank.contacts).toEqual([]);
    expect(blank.links).toEqual([]);
    expect(blank.bannedWords).toEqual([]);
    expect(blank.repeated).toBe(false);
    expect(hasQuickHit(blank)).toBe(false);

    const markup = quick(
      '<script>alert("xss")</script> 😀 SELECT * FROM posts; --',
    );
    expect(markup.links).toEqual([]);
    expect(markup.contacts).toEqual([]);
    expect(markup.bannedWords).toEqual([]);

    const longText = `${'a'.repeat(100_000)} Look at example.com for steps.`;
    const longResult = quick(longText);
    expect(longResult.safetyLevel).toBe('low');
    expect(longResult.links).toContain('example.com');
  });
});
