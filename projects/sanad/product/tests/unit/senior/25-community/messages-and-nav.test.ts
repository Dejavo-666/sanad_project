import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getNavItems } from '@/config/nav';

function readCommunity(locale: 'en' | 'ar'): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, 'community.json'),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

function flatten(value: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  if (typeof value === 'string') {
    result[prefix] = value;
    return result;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      Object.assign(result, flatten(child, prefix ? `${prefix}.${key}` : key));
    }
  }
  return result;
}

function text(flat: Record<string, string>, key: string): string {
  const value = flat[key];
  if (value === undefined) throw new Error(`Missing message ${key}`);
  return value;
}

function ordered(textValue: string, needles: readonly string[]): boolean {
  let from = 0;
  for (const needle of needles) {
    const index = textValue.indexOf(needle, from);
    if (index < 0) return false;
    from = index + needle.length;
  }
  return true;
}

describe('senior community messages and navigation', () => {
  it('has matching keys and placeholders in both languages and keeps the required wording', () => {
    const en = flatten(readCommunity('en'));
    const ar = flatten(readCommunity('ar'));
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en)) {
      expect(text(en, key).trim().length, `en ${key}`).toBeGreaterThan(0);
      expect(text(ar, key).trim().length, `ar ${key}`).toBeGreaterThan(0);
    }
    expect(text(en, 'post.notVerified')).toBe('Not verified by Sanad');
    expect(text(ar, 'post.notVerified')).toBe('لم يتحقّق منه سند');
    expect(text(en, 'share.photoReminder')).toBe(
      'I checked my photos: no faces, number plates, addresses or documents can be read.',
    );
    expect(text(ar, 'share.photoReminder')).toBe(
      'راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها.',
    );
    expect(
      ordered(text(en, 'share.neverShared'), [
        'Serial numbers',
        'VINs (vehicle identification numbers)',
        'your location',
        'your original files',
        'manuals',
        'conversations with the AI expert',
      ]),
    ).toBe(true);
    expect(
      ordered(text(ar, 'share.neverShared'), [
        'الأرقام التسلسلية',
        'أرقام هيكل السيارة (VIN)',
        'موقعك',
        'ملفاتك الأصلية',
        'الأدلة',
        'محادثاتك مع الخبير الذكي',
      ]),
    ).toBe(true);
    expect(text(en, 'profileSetup.privacyNote')).toMatch(/email/i);
    expect(text(en, 'profileSetup.privacyNote')).toMatch(/account name/i);
    expect(text(ar, 'profileSetup.privacyNote')).toContain('بريد حسابك');
    expect(text(ar, 'profileSetup.privacyNote')).toContain('اسم حسابك');

    const enSafety = text(en, 'guidelines.items.safety').toLowerCase();
    for (const word of [
      'gas',
      'mains electricity',
      'brakes',
      'steering',
      'work at height',
      'switch off',
      'isolate',
      'ventilate',
      'protection',
      'skip',
    ]) {
      expect(enSafety, word).toContain(word);
    }
    const arSafety = text(ar, 'guidelines.items.safety');
    for (const word of [
      'الغاز',
      'كهرباء الشبكة',
      'الفرامل',
      'المقود',
      'ارتفاع',
      'افصل التيار',
      'اعزل',
      'التهوية',
      'الحماية',
      'تخطّيها',
    ]) {
      expect(arSafety, word).toContain(word);
    }
  });

  it('has no outside links or age-unsafe wording and complete Arabic plurals', () => {
    for (const locale of ['en', 'ar'] as const) {
      const flat = flatten(readCommunity(locale));
      for (const [key, value] of Object.entries(flat)) {
        expect(value, `${locale}:${key}`).not.toMatch(/https?:\/\//i);
        expect(value, `${locale}:${key}`).not.toMatch(/ask an adult|اسأل.*بالغ/i);
      }
    }
    const arabicStrings = Object.values(flatten(readCommunity('ar'))).filter((value) =>
      value.includes(', plural,'),
    );
    expect(arabicStrings.length).toBeGreaterThanOrEqual(4);
    for (const value of arabicStrings) {
      expect(value).toMatch(/(?:\bzero|=0) \{/);
      for (const branch of ['one {', 'two {', 'few {', 'many {', 'other {']) {
        expect(value, branch).toContain(branch);
      }
    }
  });

  it('enables the community navigation item but keeps it off the phone primary bar', () => {
    const community = getNavItems().find((item) => item.key === 'community');
    expect(community).toEqual({
      key: 'community',
      href: '/community',
      icon: 'users',
      enabled: true,
      phonePrimary: false,
    });
  });
});
