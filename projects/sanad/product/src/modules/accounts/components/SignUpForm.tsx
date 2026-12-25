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
  Checkbox,
  Field,
  Input,
  Notice,
} from '@/components/ui';
import { getBrandName } from '@/config/brand';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';

type AuthErrorPayload = {
  code?: string;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
};

export function SignUpForm() {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as AppLocale;
  const t = useTranslations('accounts');
  const tErrors = useTranslations('errors');
  const brand = getBrandName(locale);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adultConfirmed, setAdultConfirmed] = useState(false);

  const [adultError, setAdultError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setAdultError(null);
    setPasswordError(null);

    if (password.length < 10) {
      setPasswordError(t('auth.passwordTooShort'));
      return;
    }

    if (password.length > 128) {
      setPasswordError(t('auth.passwordTooLong'));
      return;
    }

    if (!adultConfirmed) {
      setAdultError(t('auth.adultConfirmationRequired'));
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          adultConfirmed: true,
        }),
      });

      if (!response.ok) {
        let payload: AuthErrorPayload | null = null;
        try {
          payload = (await response.json()) as AuthErrorPayload;
        } catch {
          payload = null;
        }

        const code = payload?.code ?? payload?.error?.code;
        if (response.status === 429) {
          setErrorMessage(payload?.error?.message ?? tErrors('rate_limited'));
        } else if (
          code === 'USER_ALREADY_EXISTS' ||
          code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' ||
          response.status === 422
        ) {
          setErrorMessage(t('auth.emailAlreadyExists'));
        } else if (code === 'PASSWORD_TOO_SHORT') {
          setErrorMessage(t('auth.passwordTooShort'));
        } else if (code === 'PASSWORD_TOO_LONG') {
          setErrorMessage(t('auth.passwordTooLong'));
        } else {
          setErrorMessage(
            payload?.error?.message ?? t('auth.unexpectedError'),
          );
        }
        setSubmitting(false);
        return;
      }

      window.location.assign(`/${locale}/onboarding`);
    } catch {
      setErrorMessage(t('auth.unexpectedError'));
      setSubmitting(false);
    }
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <DocumentTitle parts={[t('signUp.title')]} />
      <Card padding="lg">
        <CardHeader>
          <h1 className="text-2xl font-semibold text-ink">
            {t('signUp.title')}
          </h1>
          <p className="text-base text-muted">
            {t('signUp.subtitle', { brand })}
          </p>
        </CardHeader>

        <CardContent className="mt-5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {errorMessage ? (
              <Notice tone="danger" live>
                {errorMessage}
              </Notice>
            ) : null}

            <Field label={t('signUp.nameLabel')} required>
              <Input
                type="text"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t('signUp.namePlaceholder')}
              />
            </Field>

            <Field label={t('signUp.emailLabel')} required>
              <Input
                type="email"
                name="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('signUp.emailPlaceholder')}
              />
            </Field>

            <Field
              label={t('signUp.passwordLabel')}
              hint={t('signUp.passwordHint')}
              error={passwordError ?? undefined}
              required
            >
              <Input
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (passwordError) {
                    setPasswordError(null);
                  }
                }}
              />
            </Field>

            <Checkbox
              name="adultConfirmed"
              checked={adultConfirmed}
              onChange={(event) => {
                setAdultConfirmed(event.target.checked);
                if (adultError) {
                  setAdultError(null);
                }
              }}
              label={t('signUp.adultLabel')}
              description={t('signUp.adultDescription')}
              error={adultError ?? undefined}
            />

            <Button
              type="submit"
              variant="action"
              fullWidth
              loading={submitting}
              className="mt-2"
            >
              {t('signUp.submit')}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-between text-sm text-muted">
          <span>{t('signUp.hasAccount')}</span>
          <Link
            href="/sign-in"
            className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('signUp.signInLink')}
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
