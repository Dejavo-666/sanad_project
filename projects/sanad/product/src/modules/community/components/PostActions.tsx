'use client';

import { useState } from 'react';
import {
  Bookmark,
  Check,
  Flag,
  Heart,
  Link2,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  ConfirmDialog,
  LinkButton,
  Notice,
} from '@/components/ui';
import { Link, useRouter } from '@/i18n/navigation';
import { readJsonSafe } from '../http-client';
import type { CommunityPostDetailView, CommunityProfileDto } from '../types';
import { ProfileForm } from './ProfileForm';
import { ReportDialog } from './ReportDialog';

type ErrorPayload = {
  error?: { message?: string; details?: { detail?: string } };
};

export function PostActions({ post }: { post: CommunityPostDetailView }) {
  const locale = useLocale();
  const t = useTranslations('community');
  const router = useRouter();
  const [liked, setLiked] = useState(post.liked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [bookmarked, setBookmarked] = useState(post.bookmarked);
  const [following, setFollowing] = useState(post.followingAuthor);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [profileRequired, setProfileRequired] = useState(false);
  const [deletedMessage, setDeletedMessage] = useState(false);
  const [profile, setProfile] = useState<CommunityProfileDto | null>(null);

  const parseError = async (response: Response): Promise<string> => {
    const payload = await readJsonSafe<ErrorPayload>(response);
    return payload?.error?.message ?? t('errors.generic');
  };

  const toggleLike = async () => {
    setError(null);
    setBusy('like');
    try {
      const response = await fetch(
        `/api/community/posts/${encodeURIComponent(post.id)}/react`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify({ active: !liked }),
        },
      );
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      const payload = (await response.json()) as {
        liked?: boolean;
        likeCount?: number;
      };
      setLiked(payload.liked ?? !liked);
      setLikeCount(payload.likeCount ?? likeCount);
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  const toggleBookmark = async () => {
    setError(null);
    setBusy('bookmark');
    try {
      const response = await fetch('/api/bookmarks', {
        method: bookmarked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ targetType: 'post', targetId: post.id }),
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setBookmarked(!bookmarked);
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  const toggleFollow = async () => {
    setError(null);
    setBusy('follow');
    try {
      const response = await fetch('/api/follows', {
        method: following ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ handle: post.author.handle }),
      });
      if (response.status === 409) {
        const payload = await readJsonSafe<ErrorPayload>(response);
        if (payload?.error?.details?.detail === 'profile_required') {
          setProfileRequired(true);
          setBusy(null);
          return;
        }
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

  const copyLink = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setError(t('errors.generic'));
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/community/posts/${encodeURIComponent(post.id)}`,
        {
          method: 'DELETE',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setDeletedMessage(true);
      setDeleteOpen(false);
      router.push('/community');
    } catch {
      setError(t('errors.generic'));
    } finally {
      setDeleting(false);
    }
  };

  const similarText = [post.title, post.share.description ?? post.snippet]
    .filter((part) => typeof part === 'string' && part.trim().length > 0)
    .join('\n');

  return (
    <section className="flex flex-col gap-4" data-testid="post-actions">
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {deletedMessage ? (
        <Notice tone="success" live>
          {t('post.deleted')}
        </Notice>
      ) : null}

      {profileRequired ? (
        <ProfileForm
          onSaved={(saved) => {
            setProfile(saved);
            setProfileRequired(false);
            void toggleFollow();
          }}
          onCancel={() => setProfileRequired(false)}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={liked ? 'primary' : 'secondary'}
          loading={busy === 'like'}
          onClick={() => void toggleLike()}
          data-testid="post-like-button"
          aria-pressed={liked}
        >
          <Heart aria-hidden="true" className="h-4 w-4" />
          <span>{liked ? t('post.unlike') : t('post.like')}</span>
        </Button>
        <span className="text-sm text-muted" data-testid="post-like-count">
          {t('post.likes', { count: likeCount })}
        </span>

        <Button
          type="button"
          variant={bookmarked ? 'primary' : 'secondary'}
          loading={busy === 'bookmark'}
          onClick={() => void toggleBookmark()}
          data-testid="post-bookmark-button"
          aria-pressed={bookmarked}
        >
          <Bookmark aria-hidden="true" className="h-4 w-4" />
          <span>{bookmarked ? t('post.unbookmark') : t('post.bookmark')}</span>
        </Button>

        {!post.isOwner ? (
          <Button
            type="button"
            variant={following ? 'primary' : 'secondary'}
            loading={busy === 'follow'}
            onClick={() => void toggleFollow()}
            data-testid="post-follow-button"
            aria-pressed={following}
          >
            <UserPlus aria-hidden="true" className="h-4 w-4" />
            <span>
              {following
                ? t('post.unfollow')
                : t('post.follow', {
                    name: post.author.displayName || post.author.handle,
                  })}
            </span>
          </Button>
        ) : null}

        <Button
          type="button"
          variant="secondary"
          onClick={() => void copyLink()}
          data-testid="post-copy-link-button"
        >
          {copied ? (
            <Check aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Link2 aria-hidden="true" className="h-4 w-4" />
          )}
          <span>{copied ? t('post.linkCopied') : t('post.copyLink')}</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={() => setReportOpen(true)}
          data-testid="post-report-button"
        >
          <Flag aria-hidden="true" className="h-4 w-4" />
          <span>{t('post.report')}</span>
        </Button>

        {post.isOwner ? (
          <Button
            type="button"
            variant="danger"
            onClick={() => setDeleteOpen(true)}
            data-testid="post-delete-button"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            <span>{t('post.delete')}</span>
          </Button>
        ) : null}
      </div>

      <p className="text-xs text-muted">{t('post.linkNote')}</p>

      {profile ? (
        <p className="text-xs text-muted" data-testid="post-profile-saved">
          {t('profileSetup.saved')}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 rounded-card border border-line bg-card p-4">
        <LinkButton
          href={`/projects/new?text=${encodeURIComponent(similarText)}`}
          variant="secondary"
          data-testid="post-start-similar"
        >
          {t('post.startSimilar')}
        </LinkButton>
        <p className="text-xs text-muted">{t('post.startSimilarHelp')}</p>
        {post.isOwner && post.kind === 'project' ? (
          <Link
            href={`/community/new?kind=progress&parent=${post.id}`}
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
            data-testid="post-add-progress-link"
          >
            {t('post.addProgress')}
          </Link>
        ) : null}
      </div>

      <ReportDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="post"
        targetId={post.id}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        title={t('post.delete')}
        description={t('post.deleteConfirm')}
        confirmLabel={t('post.delete')}
        loading={deleting}
      />
    </section>
  );
}
