import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { AppError } from '@/lib/errors';
import { ExpertEmergency } from '@/modules/expert/components/ExpertEmergency';
import { isEmergencyText, withEmergencyFlag } from '@/modules/expert/emergency';
import arSafety from '../../../messages/ar/safety.json';
import enSafety from '../../../messages/en/safety.json';

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function show(locale: 'en' | 'ar', shown: boolean): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      { locale, messages: { safety: locale === 'ar' ? arSafety : enSafety } },
      createElement(ExpertEmergency, { shown, country: 'JO', locale }),
    ),
  );
}

describe('an emergency in the expert conversation', () => {
  it('recognises danger in both languages', () => {
    expect(isEmergencyText('I smell gas in the kitchen')).toBe(true);
    expect(isEmergencyText('أشم رائحة غاز في المطبخ')).toBe(true);
    expect(isEmergencyText('My tap drips at night')).toBe(false);
    expect(isEmergencyText(null)).toBe(false);
  });

  it('carries the flag with the answer and with a limit, and invents none', async () => {
    const limit = async () => {
      throw new AppError('limit_reached', 429, { metric: 'expert_messages' });
    };
    expect(await withEmergencyFlag('I smell gas', async () => ({ id: 'm1' }))).toEqual({
      id: 'm1',
      emergency: true,
    });
    await expect(withEmergencyFlag('I smell gas', limit)).rejects.toMatchObject({
      status: 429,
      details: { metric: 'expert_messages', emergency: true },
    });
    const calm = await withEmergencyFlag('My tap drips', limit).catch((error: AppError) => error);
    expect((calm as AppError).details).toEqual({ metric: 'expert_messages' });
  });

  it.each(['en', 'ar'] as const)('shows the numbers of the country in %s', (locale) => {
    const html = show(locale, true);
    expect(html).toContain('data-testid="expert-emergency"');
    expect(html).toContain('911');
    expect(show(locale, false)).toBe('');
  });
});
