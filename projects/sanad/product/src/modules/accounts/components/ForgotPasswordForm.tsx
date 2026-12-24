'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Field, Input, Notice, Tech } from '@/components/ui';
import { PublicCard } from './PublicCard';

type AskResult = 'sent' | 'tooMany' | 'failed';

/** Asks for a link by email. The answer is the same if nobody has that address. */
async function askForLink(email: string, locale: string): Promise<AskResult> {
  try {
    const response = await fetch('/api/auth/request-password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-locale': locale },
      body: JSON.stringify({ email }),
    });
    if (response.ok) return 'sent';
    return response.status === 429 ? 'tooMany' : 'failed';
  } catch {
    return 'failed';
  }
}

export function ForgotPasswordForm({ emailOn }: { emailOn: boolean }) {
  const locale = useLocale();
  const t = useTranslations('accounts');
  const [email, setEmail] = useState('');
  const [emailProblem, setEmailProblem] = useState(false);
  const [result, setResult] = useState<AskResult | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    const looksRight = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
    setEmailProblem(!looksRight);
    setResult(null);
    if (!looksRight) return;
    setBusy(true);
    setResult(await askForLink(address, locale));
    setBusy(false);
  };

  if (!emailOn) {
    return (
      <PublicCard title={t('forgotPassword.title')}>
        <Notice tone="info" title={t('forgotPassword.offTitle')}>
          {t.rich('forgotPassword.offText', {
            codepath: (chunks) => <Tech mono>{chunks}</Tech>,
          })}
        </Notice>
      </PublicCard>
    );
  }

  return (
    <PublicCard
      title={t('forgotPassword.title')}
      text={result === 'sent' ? undefined : t('forgotPassword.text')}
    >
      {result === 'sent' ? (
        <Notice tone="success" title={t('forgotPassword.sentTitle')} live>
          {t('forgotPassword.sentText')}
        </Notice>
      ) : (
        <form
          method="post"
          onSubmit={submit}
          className="flex flex-col gap-4"
          noValidate
        >
          {result ? (
            <Notice tone="danger" live>
              {t(`forgotPassword.${result}`)}
            </Notice>
          ) : null}
          <Field
            label={t('signIn.emailLabel')}
            error={emailProblem ? t('forgotPassword.emailProblem') : undefined}
            required
          >
            <Input
              type="email"
              name="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t('signIn.emailPlaceholder')}
            />
          </Field>
          <Button type="submit" variant="action" fullWidth loading={busy}>
            {t('forgotPassword.submit')}
          </Button>
        </form>
      )}
    </PublicCard>
  );
}
