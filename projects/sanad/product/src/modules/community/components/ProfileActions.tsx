'use client';

import { useState } from 'react';
import { Ban, Pencil, UserPlus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  ConfirmDialog,
  Notice,
} from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import { readJsonSafe } from '../http-client';
import type {
  CommunityProfileDto,
  ProfileRelation,
} from '../types';
import { ProfileForm } from './ProfileForm';

type ErrorPayload = {
  error?: { message?: string; details?: { detail?: string } };
};

export type ProfileActionsProps = {
  handle: string;
  profile: CommunityProfileDto;
  relation: ProfileRelation;
};

export function ProfileActions({ handle, profile, relation }: ProfileActionsProps) {
  const locale = useLocale();
  const t = useTranslations('community');
  const router = useRouter();
  const [following, setFollowing] = useState(relation.isFollowing);
  const [blocked, setBlocked] = useState(relation.isBlocked);
  const [editing, setEditing] = useState(false);
  const [profileRequired, setProfileRequired] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const displayName = profile.displayName || handle;

  const parseError = async (response: Response): Promise<string> => {
    const payload = await readJsonSafe<ErrorPayload>(response);
    return payload?.error?.message ?? t('errors.generic');
  };

  const toggleFollow = async () => {
    setError(null);
    setMessage(null);
    setBusy('follow');
    try {
      const response = await fetch('/api/follows', {
        method: following ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ handle }),
      });
      if (response.status === 409) {
        const payload = await readJsonSafe<ErrorPayload>(response);
        if (payload?.error?.details?.detail === 'profile_required') {
          setProfileRequired(true);
          return;
        }
      }
      if (response.status === 429) {
        setError(t('profile.followLimit'));
        return;
      }
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setFollowing(!following);
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  const block = async () => {
    setError(null);
    setMessage(null);
    setBusy('block');
    try {
      const response = await fetch('/api/community/blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ handle }),
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setBlocked(true);
      setFollowing(false);
      setConfirmBlock(false);
      setMessage(t('profile.blocked', { name: displayName }));
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  const unblock = async () => {
    setError(null);
    setMessage(null);
    setBusy('block');
    try {
      const response = await fetch('/api/community/blocks', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ handle }),
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setBlocked(false);
      setMessage(t('profile.unblocked', { name: displayName }));
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="flex flex-col gap-3" data-testid="profile-actions">
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {message ? (
        <Notice tone="success" live>
          <span data-testid="profile-action-message">{message}</span>
        </Notice>
      ) : null}

      {profileRequired ? (
        <ProfileForm
          onSaved={() => {
            setProfileRequired(false);
            void toggleFollow();
          }}
          onCancel={() => setProfileRequired(false)}
        />
      ) : null}

      {editing ? (
        <ProfileForm
          mode="edit"
          initialHandle={profile.handle}
          initialDisplayName={profile.displayName}
          initialBio={profile.bio}
          initialVisibility={profile.visibility ?? ''}
          onSaved={() => {
            setEditing(false);
            setMessage(t('profileSetup.saved'));
            router.refresh();
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        {relation.isSelf ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setEditing(true)}
            data-testid="profile-edit-button"
          >
            <Pencil aria-hidden="true" className="h-4 w-4" />
            <span>{t('profile.edit')}</span>
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant={following ? 'primary' : 'secondary'}
              loading={busy === 'follow'}
              onClick={() => void toggleFollow()}
              data-testid="profile-follow-button"
              aria-pressed={following}
            >
              <UserPlus aria-hidden="true" className="h-4 w-4" />
              <span>
                {following
                  ? t('post.unfollow')
                  : t('post.follow', { name: displayName })}
              </span>
            </Button>
            {blocked ? (
              <Button
                type="button"
                variant="secondary"
                loading={busy === 'block'}
                onClick={() => void unblock()}
                data-testid="profile-unblock-button"
              >
                <Ban aria-hidden="true" className="h-4 w-4" />
                <span>{t('profile.unblock')}</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="danger"
                loading={busy === 'block'}
                onClick={() => setConfirmBlock(true)}
                data-testid="profile-block-button"
              >
                <Ban aria-hidden="true" className="h-4 w-4" />
                <span>{t('profile.block')}</span>
              </Button>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmBlock}
        onClose={() => setConfirmBlock(false)}
        onConfirm={block}
        title={t('profile.block')}
        description={t('profile.blockConfirm', { name: displayName })}
        confirmLabel={t('profile.block')}
        loading={busy === 'block'}
      />
    </section>
  );
}
