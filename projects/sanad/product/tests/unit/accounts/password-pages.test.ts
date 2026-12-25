import { createElement, type ComponentProps, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'use-intl';
import { describe, expect, it, vi } from 'vitest';
import arAccounts from '../../../messages/ar/accounts.json';
import arUi from '../../../messages/ar/ui.json';
import enAccounts from '../../../messages/en/accounts.json';
import enUi from '../../../messages/en/ui.json';

// The shared stub has no t.rich, so these pages use the real library behind next-intl.
vi.mock('next-intl', () => import('use-intl'));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children?: ReactNode }) =>
    createElement('a', { href }, children),
}));

import { ForgotPasswordForm } from '@/modules/accounts/components/ForgotPasswordForm';
import { ResetPasswordForm } from '@/modules/accounts/components/ResetPasswordForm';
import { SignInForm } from '@/modules/accounts/components/SignInForm';

const MESSAGES = {
  en: { accounts: enAccounts, ui: enUi },
  ar: { accounts: arAccounts, ui: arUi },
};

// createElement adds the children, which IntlProvider's type asks for in the props.
const Provider = IntlProvider as ComponentType<
  Omit<ComponentProps<typeof IntlProvider>, 'children'>
>;

function render(locale: 'en' | 'ar', element: ReactElement): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      { locale, messages: MESSAGES[locale], timeZone: 'UTC' },
      element,
    ),
  );
}

describe.each(['en', 'ar'] as const)('password pages (%s)', (locale) => {
  const texts = MESSAGES[locale].accounts;

  it('keeps the note about the script while email is off, without a link', () => {
    const html = render(locale, createElement(SignInForm, { resetByEmail: false }));
    expect(html).toContain('scripts/reset-password.ts');
    expect(html).not.toContain('/forgot-password');
  });

  it('shows the link in place of the note when email is on', () => {
    const html = render(locale, createElement(SignInForm, { resetByEmail: true }));
    expect(html).toContain('href="/forgot-password"');
    expect(html).toContain(texts.forgotPassword.title);
    expect(html).not.toContain('scripts/reset-password.ts');
  });

  it('says on the forgot page that no email is sent, and names the way out', () => {
    const html = render(locale, createElement(ForgotPasswordForm, { emailOn: false }));
    expect(html).toContain(texts.forgotPassword.offTitle);
    expect(html).toContain('scripts/reset-password.ts');
    expect(html).not.toContain('<form');
    expect(render(locale, createElement(ForgotPasswordForm, { emailOn: true }))).toContain('<form');
  });

  it('offers a new link when the address of the reset page holds none', () => {
    const html = render(locale, createElement(ResetPasswordForm, { token: '' }));
    expect(html).toContain(texts.resetPassword.expiredTitle);
    expect(html).toContain('href="/forgot-password"');
    expect(html).not.toContain('<form');
  });
});
