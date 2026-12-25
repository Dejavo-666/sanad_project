'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Field, getButtonClasses, Input, Notice } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { PublicCard } from './PublicCard';

const MIN_LENGTH = 10;
const MAX_LENGTH = 128;

type Problem = 'length' | 'different' | 'tooMany' | 'failed';
type SaveResult = 'done' | 'expired' | 'tooMany' | 'failed';

async function savePassword(
  token: string,
  newPassword: string,
  locale: string,
): Promise<SaveResult> {
  try {
    const response = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-locale': locale },
      body: JSON.stringify({ token, newPassword }),
    });
    if (response.ok) return 'done';
    if (response.status === 429) return 'tooMany';
    const data = (await response.json()) as { code?: string } | null;
    return data?.code === 'INVALID_TOKEN' ? 'expired' : 'failed';
  } catch {
    return 'failed';
  }
}

export function ResetPasswordForm({ token }: { token: string }) {
  const locale = useLocale();
  const t = useTranslations('accounts');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [state, setState] = useState<'form' | 'done' | 'expired'>(
    token ? 'form' : 'expired',
  );
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < MIN_LENGTH || password.length > MAX_LENGTH) {
      setProblem('length');
      return;
    }
    if (password !== again) {
      setProblem('different');
      return;
    }
    setProblem(null);
    setBusy(true);
    const result = await savePassword(token, password, locale);
    if (result === 'done' || result === 'expired') {
      setState(result);
    } else {
      setProblem(result);
    }
    setBusy(false);
  };

  if (state === 'done') {
    return (
      <PublicCard title={t('resetPassword.title')}>
        <Notice tone="success" title={t('resetPassword.doneTitle')} live>
          {t('resetPassword.doneText')}
        </Notice>
      </PublicCard>
    );
  }

  if (state === 'expired') {
    return (
      <PublicCard title={t('resetPassword.title')}>
        <div className="flex flex-col gap-4">
          <Notice tone="warning" title={t('resetPassword.expiredTitle')} live>
            {t('resetPassword.expiredText')}
          </Notice>
          <Link
            href="/forgot-password"
            className={getButtonClasses({ variant: 'primary' })}
          >
            {t('resetPassword.askAgain')}
          </Link>
        </div>
      </PublicCard>
    );
  }

  return (
    <PublicCard title={t('resetPassword.title')} text={t('resetPassword.text')}>
      <form
        method="post"
        onSubmit={submit}
        className="flex flex-col gap-4"
        noValidate
      >
        {problem === 'tooMany' || problem === 'failed' ? (
          <Notice tone="danger" live>
            {t(`forgotPassword.${problem}`)}
          </Notice>
        ) : null}
        <Field
          label={t('profile.newPasswordLabel')}
          hint={t('signUp.passwordHint')}
          error={
            problem === 'length'
              ? password.length > MAX_LENGTH
                ? t('auth.passwordTooLong')
                : t('auth.passwordTooShort')
              : undefined
          }
          required
        >
          <Input
            type="password"
            name="newPassword"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Field
          label={t('profile.confirmPasswordLabel')}
          error={
            problem === 'different' ? t('profile.passwordMismatch') : undefined
          }
          required
        >
          <Input
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            value={again}
            onChange={(event) => setAgain(event.target.value)}
          />
        </Field>
        <Button type="submit" variant="action" fullWidth loading={busy}>
          {t('resetPassword.submit')}
        </Button>
      </form>
    </PublicCard>
  );
}
