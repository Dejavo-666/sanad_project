'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Field,
  Input,
  Notice,
  RadioCards,
  Textarea,
} from '@/components/ui';
import { readJsonSafe } from '../http-client';
import type { CommunityProfileDto } from '../types';

export type ProfileFormProps = {
  mode?: 'create' | 'edit';
  initialHandle?: string;
  initialDisplayName?: string;
  initialBio?: string | null;
  initialVisibility?: string;
  onSaved: (profile: CommunityProfileDto) => void;
  onCancel?: () => void;
};

type ApiError = {
  error?: { code?: string; message?: string; details?: { detail?: string } };
};

export function ProfileForm({
  mode = 'create',
  initialHandle = '',
  initialDisplayName = '',
  initialBio = '',
  initialVisibility = '',
  onSaved,
  onCancel,
}: ProfileFormProps) {
  const locale = useLocale();
  const t = useTranslations('community');
  const tUi = useTranslations('ui');
  const [handle, setHandle] = useState(initialHandle);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [bio, setBio] = useState(initialBio ?? '');
  const [visibility, setVisibility] = useState(initialVisibility);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);
    const normalizedHandle = handle.trim().toLowerCase();
    if (
      !/^[a-z0-9](?:[a-z0-9-]{1,18}[a-z0-9])$/.test(normalizedHandle) ||
      normalizedHandle.includes('--')
    ) {
      setError(t('profileSetup.handleInvalid'));
      return;
    }
    if (!visibility) {
      setError(t('share.audienceNeeded'));
      return;
    }
    setSaving(true);
    try {
      const response = await fetch('/api/community/profile', {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({
          handle: normalizedHandle,
          displayName: displayName.trim(),
          bio: bio.trim() || null,
          visibility,
        }),
      });
      const payload = await readJsonSafe<
        { profile?: CommunityProfileDto } & ApiError
      >(response);
      if (!response.ok) {
        const detail = payload?.error?.details?.detail;
        if (response.status === 409 && detail === 'handle_taken') {
          setError(t('profileSetup.handleTaken'));
        } else if (detail === 'handle_reserved') {
          setError(t('profileSetup.handleReserved'));
        } else if (detail === 'handle_invalid') {
          setError(t('profileSetup.handleInvalid'));
        } else {
          setError(payload?.error?.message ?? t('errors.generic'));
        }
        return;
      }
      if (payload?.profile) {
        setSaved(true);
        onSaved(payload.profile);
      }
    } catch {
      setError(t('errors.generic'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
      data-testid="community-profile-form"
    >
      <div>
        <h2 className="text-lg font-semibold text-ink">{t('profileSetup.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('profileSetup.intro')}</p>
      </div>

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {saved ? (
        <Notice tone="success" live>
          {t('profileSetup.saved')}
        </Notice>
      ) : null}

      <Field
        label={t('profileSetup.handleLabel')}
        hint={t('profileSetup.handleHelp', {
          handle: handle.trim().toLowerCase() || 'name',
        })}
        required
      >
        <Input
          name="handle"
          dir="ltr"
          autoComplete="username"
          value={handle}
          onChange={(event) => setHandle(event.target.value)}
          data-testid="profile-handle-input"
        />
      </Field>

      <Field
        label={t('profileSetup.displayNameLabel')}
        hint={t('profileSetup.displayNameHelp')}
        required
      >
        <Input
          name="displayName"
          dir="auto"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          data-testid="profile-display-name-input"
        />
      </Field>

      <Field label={t('profileSetup.bioLabel')}>
        <Textarea
          name="bio"
          dir="auto"
          placeholder={t('profileSetup.bioPlaceholder')}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          data-testid="profile-bio-input"
        />
      </Field>

      <RadioCards
        name="visibility"
        legend={t('profileSetup.visibilityLabel')}
        value={visibility}
        onValueChange={setVisibility}
        options={[
          {
            value: 'everyone',
            label: t('audience.everyone'),
            description: t('audience.everyoneHelp'),
          },
          {
            value: 'followers',
            label: t('audience.followers'),
            description: t('audience.followersHelp'),
          },
          {
            value: 'nobody',
            label: t('audience.nobody'),
            description: t('audience.nobodyHelp'),
          },
        ]}
      />

      <p className="text-sm text-muted">{t('profileSetup.privacyNote')}</p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="action"
          loading={saving}
          data-testid="profile-save-button"
        >
          {t('profileSetup.save')}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {tUi('actions.cancel')}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
