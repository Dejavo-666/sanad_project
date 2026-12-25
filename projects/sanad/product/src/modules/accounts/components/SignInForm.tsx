'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DocumentTitle,
  Field,
  Input,
  Notice,
  Tech,
} from '@/components/ui';
import { getBrandName } from '@/config/brand';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';

type ProfileApiResponse = {
  profile?: {
    locale?: AppLocale;
    onboardedAt?: string | null;
  };
};

type AuthErrorPayload = {
  code?: string;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
};

export function SignInForm({ resetByEmail }: { resetByEmail: boolean }) {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as AppLocale;
  const t = useTranslations('accounts');
  const tErrors = useTranslations('errors');
  const brand = getBrandName(locale);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      if (!response.ok) {
        let payload: AuthErrorPayload | null = null;
        try {
          payload = (await response.json()) as AuthErrorPayload;
        } catch {
          payload = null;
        }

        if (response.status === 429) {
          setErrorMessage(payload?.error?.message ?? tErrors('rate_limited'));
        } else if (response.status === 401) {
          setErrorMessage(
            payload?.error?.message ?? t('auth.invalidCredentials'),
          );
        } else {
          setErrorMessage(
            payload?.error?.message ?? t('auth.unexpectedError'),
          );
        }
        setSubmitting(false);
        return;
      }

      let targetLocale: AppLocale = locale;
      let destination = 'home';

      try {
        const profileResponse = await fetch('/api/profile', {
          headers: { 'x-locale': locale },
          cache: 'no-store',
        });
        if (profileResponse.ok) {
          const data = (await profileResponse.json()) as ProfileApiResponse;
          if (data.profile?.locale === 'ar' || data.profile?.locale === 'en') {
            targetLocale = data.profile.locale;
          }
          if (!data.profile?.onboardedAt) {
            destination = 'onboarding';
          }
        }
      } catch {
        // Fall back to current locale home if profile read fails transiently.
      }

      window.location.assign(`/${targetLocale}/${destination}`);
    } catch {
      setErrorMessage(t('auth.unexpectedError'));
      setSubmitting(false);
    }
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <DocumentTitle parts={[t('signIn.title')]} />
      <Card padding="lg">
        <CardHeader>
          <h1 className="text-2xl font-semibold text-ink">
            {t('signIn.title')}
          </h1>
          <p className="text-base text-muted">
            {t('signIn.subtitle', { brand })}
          </p>
        </CardHeader>

        <CardContent className="mt-5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {errorMessage ? (
              <Notice tone="danger" live>
                {errorMessage}
              </Notice>
            ) : null}

            <Field label={t('signIn.emailLabel')} required>
              <Input
                type="email"
                name="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('signIn.emailPlaceholder')}
              />
            </Field>

            <Field label={t('signIn.passwordLabel')} required>
              <Input
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>

            {resetByEmail ? (
              <Link
                href="/forgot-password"
                className="inline-flex min-h-11 items-center self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t('forgotPassword.title')}
              </Link>
            ) : null}

            <Button
              type="submit"
              variant="action"
              fullWidth
              loading={submitting}
              className="mt-2"
            >
              {t('signIn.submit')}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-between text-sm text-muted">
          <span>{t('signIn.noAccount', { brand })}</span>
          <Link
            href="/sign-up"
            className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('signIn.createAccount')}
          </Link>
        </CardFooter>
      </Card>

      {resetByEmail ? null : (
        <Notice tone="info" title={t('signIn.resetNoteTitle')}>
          {t.rich('signIn.resetNoteBody', {
            codepath: (chunks) => <Tech mono>{chunks}</Tech>,
          })}
        </Notice>
      )}
    </div>
  );
}
