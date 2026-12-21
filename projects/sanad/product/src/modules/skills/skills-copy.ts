import enSkills from '../../../messages/en/skills.json' with { type: 'json' };
import arSkills from '../../../messages/ar/skills.json' with { type: 'json' };
import { getBrandName } from '@/config/brand';
import type { LocaleCode } from '@/db/schema';

export type SkillsCopy = typeof enSkills;

export function skillsCopy(locale: LocaleCode): SkillsCopy {
  return locale === 'ar' ? (arSkills as unknown as SkillsCopy) : enSkills;
}

export function fillTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  let result = template;
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll(`{${key}}`, String(value));
  }
  return result;
}

export function skillStatement(locale: LocaleCode): string {
  const copy = skillsCopy(locale);
  return fillTemplate(copy.statement, { brand: getBrandName(locale) });
}
