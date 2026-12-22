'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { RulesPrompt } from '@/modules/moderation/components/RulesPrompt';
import {
  LimitNotice,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import { limitErrorFromPayload } from '@/modules/plans/limit-error';
import { readJsonSafe } from '../http-client';
import type {
  CommunityMediaView,
  CommunityProfileDto,
  ShareChoices,
  ShareSnapshot,
} from '../types';
import { ProfileForm } from './ProfileForm';
import { ShareFields } from './ShareFields';
import { SharePreview } from './SharePreview';
import { useSharePreview } from './useSharePreview';
import {
  mapShareError,
  previewSections,
  type ShareProjectOption,
  type SharePhotoOption,
} from './share-form-utils';

export type { ShareProjectOption, SharePhotoOption };

export type ShareFormProps = {
  projects: readonly ShareProjectOption[];
  earlierPosts: readonly { id: string; title: string }[];
  projectPhotos: Record<string, SharePhotoOption[]>;
  initialKind: 'project' | 'video' | 'tip' | 'progress';
  initialProjectId: string;
  initialParentId: string;
};

type ApiError = {
  error?: { code?: string; message?: string; details?: { detail?: string } };
};

export function ShareForm({
  projects,
  earlierPosts,
  projectPhotos,
  initialKind,
  initialProjectId,
  initialParentId,
}: ShareFormProps) {
  const locale = useLocale();
  const t = useTranslations('community');
  const tModeration = useTranslations('moderation');
  const [kind, setKind] = useState<'project' | 'video' | 'tip' | 'progress'>(
    initialKind,
  );
  const initialProject = projects.find((project) => project.id === initialProjectId);
  const [projectId, setProjectId] = useState(initialProjectId);
  const [parentPostId, setParentPostId] = useState(initialParentId);
  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [tip, setTip] = useState('');
  const [update, setUpdate] = useState('');
  const [choices, setChoices] = useState<ShareChoices>({});
  const [audience, setAudience] = useState('');
  const [photoChecked, setPhotoChecked] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [videoDescription, setVideoDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [profileRequired, setProfileRequired] = useState(false);
  const [rulesRequired, setRulesRequired] = useState(false);
  const [savedProfile, setSavedProfile] = useState<CommunityProfileDto | null>(null);
  const [uploadedVideo, setUploadedVideo] = useState<{
    videoUploadId: string;
    posterUploadId: string;
  } | null>(null);

  const { preview: projectPreviewSnapshot, error: projectPreviewError } =
    useSharePreview(kind, projectId, choices);

  const handleProjectChange = (nextId: string) => {
    setProjectId(nextId);
    const next = projects.find((project) => project.id === nextId);
    if (next && (!title.trim() || projects.some((project) => project.title === title))) {
      setTitle(next.title);
    }
  };

  const mapError = (payload: ApiError | null, fallback: string): string =>
    mapShareError(payload, {
      locale: locale === 'ar' ? 'ar' : 'en',
      t: (key, values) => t(key as never, values as never),
      tModeration: (key, values) => tModeration(key as never, values as never),
      fallback,
    });

  const uploadVideoIfNeeded = async (): Promise<{
    videoUploadId: string;
    posterUploadId: string;
  } | null> => {
    if (uploadedVideo) return uploadedVideo;
    if (!videoFile) {
      setError(t('errors.generic'));
      return null;
    }
    if (!posterFile) {
      setError(t('share.video.posterNeeded'));
      return null;
    }
    const formData = new FormData();
    formData.append('file', videoFile);
    formData.append('poster', posterFile);
    const response = await fetch('/api/community/videos', {
      method: 'POST',
      headers: { 'x-locale': locale },
      body: formData,
    });
    const payload = await readJsonSafe<
      ApiError & { videoUploadId?: string; posterUploadId?: string }
    >(response);
    if (!response.ok) {
      const limit = limitErrorFromPayload(payload);
      if (limit) {
        setLimitError(limit);
        return null;
      }
      setError(mapError(payload, t('errors.generic')));
      return null;
    }
    if (!payload?.videoUploadId || !payload?.posterUploadId) {
      setError(t('errors.generic'));
      return null;
    }
    const ids = {
      videoUploadId: payload.videoUploadId,
      posterUploadId: payload.posterUploadId,
    };
    setUploadedVideo(ids);
    return ids;
  };

  const submitPost = async () => {
    setError(null);
    setLimitError(null);
    setSubmitted(false);
    if (!title.trim()) {
      setError(t('errors.generic'));
      return;
    }
    if (!audience) {
      setError(t('share.audienceNeeded'));
      return;
    }
    if (
      kind === 'project' &&
      (choices.beforePhotos || choices.afterPhotos) &&
      !photoChecked
    ) {
      setError(t('share.photoReminderNeeded'));
      return;
    }
    if (kind === 'video') {
      const len = Array.from(videoDescription.trim()).length;
      if (len < 10 || len > 1000) {
        setError(t('share.video.descriptionNeeded'));
        return;
      }
    }
    setSubmitting(true);
    try {
      let body: Record<string, unknown>;
      if (kind === 'project') {
        body = {
          kind,
          projectId,
          title: title.trim(),
          audience,
          choices,
          photoReminderChecked: photoChecked,
        };
      } else if (kind === 'progress') {
        body = {
          kind,
          parentPostId,
          title: title.trim(),
          audience,
          update: update.trim(),
        };
      } else if (kind === 'tip') {
        body = { kind, title: title.trim(), audience, tip: tip.trim() };
      } else {
        const uploaded = await uploadVideoIfNeeded();
        if (!uploaded) {
          setSubmitting(false);
          return;
        }
        body = {
          kind,
          title: title.trim(),
          audience,
          videoDescription: videoDescription.trim(),
          ...uploaded,
        };
      }
      const response = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify(body),
      });
      const payload = await readJsonSafe<
        ApiError & { post?: { id: string } }
      >(response);
      if (
        response.status === 409 &&
        payload?.error?.details?.detail === 'profile_required'
      ) {
        setProfileRequired(true);
        return;
      }
      if (
        response.status === 409 &&
        payload?.error?.details?.detail === 'rules_required'
      ) {
        setRulesRequired(true);
        return;
      }
      if (!response.ok) {
        const limit = limitErrorFromPayload(payload);
        if (limit) {
          setLimitError(limit);
          return;
        }
        setError(mapError(payload, t('errors.generic')));
        return;
      }
      setSubmitted(true);
    } catch {
      setError(t('errors.generic'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitPost();
  };

  const selectedPhotos = useMemo(() => {
    if (kind !== 'project' || !projectId) return [];
    const photos = projectPhotos[projectId] ?? [];
    const media: CommunityMediaView[] = [];
    if (choices.beforePhotos) {
      photos
        .filter((photo) => photo.role === 'before')
        .forEach((photo, position) =>
          media.push({
            id: photo.id,
            role: 'before',
            position,
            url: photo.url,
            thumbUrl: photo.thumbUrl,
            mime: photo.mime,
            width: photo.width,
            height: photo.height,
          }),
        );
    }
    if (choices.afterPhotos) {
      photos
        .filter((photo) => photo.role === 'after')
        .forEach((photo, position) =>
          media.push({
            id: photo.id,
            role: 'after',
            position,
            url: photo.url,
            thumbUrl: photo.thumbUrl,
            mime: photo.mime,
            width: photo.width,
            height: photo.height,
          }),
        );
    }
    return media;
  }, [kind, projectId, projectPhotos, choices.beforePhotos, choices.afterPhotos]);

  const previewSnapshot: ShareSnapshot | null =
    kind === 'project'
      ? projectPreviewSnapshot
      : {
          title: title.trim() || '—',
          outcome: 'running',
          description:
            kind === 'tip' ? tip : kind === 'progress' ? update : videoDescription,
        };
  const previewSectionsForKind =
    kind === 'video'
      ? [{ key: 'description' as const }]
      : previewSections(previewSnapshot);
  const previewTitle = title.trim() || previewSnapshot?.title || '';
  const showPreview = kind !== 'project' || previewSnapshot !== null;

  return (
    <>
      {/* Kept outside the share form: browsers drop a nested form, so its button would submit this one. */}
      {profileRequired ? (
        <ProfileForm
          onSaved={(profile) => {
            setSavedProfile(profile);
            setProfileRequired(false);
            void submitPost();
          }}
          onCancel={() => setProfileRequired(false)}
        />
      ) : null}
      {rulesRequired ? (
        <RulesPrompt
          onAccepted={() => {
            setRulesRequired(false);
            void submitPost();
          }}
          onCancel={() => setRulesRequired(false)}
        />
      ) : null}
      <form onSubmit={handleSubmit} className="flex flex-col gap-6" data-testid="share-form">
        <p className="text-base text-muted">{t('share.intro')}</p>
        {limitError ? <LimitNotice {...limitError} /> : null}
        {error ? (
          <Notice tone="danger" live>
            <span data-testid="share-error">{error}</span>
          </Notice>
        ) : null}
        {submitted ? (
          <Notice tone="success" live>
            <span data-testid="share-submitted">{t('share.submitted')}</span>
          </Notice>
        ) : null}
        {savedProfile ? (
          <Notice tone="success" live>
            {t('profileSetup.saved')}
          </Notice>
        ) : null}
        <ShareFields
          kind={kind}
          projects={projects}
          projectId={projectId}
          parentPostId={parentPostId}
          earlierPosts={earlierPosts}
          title={title}
          tip={tip}
          update={update}
          choices={choices}
          audience={audience}
          photoChecked={photoChecked}
          videoDescription={videoDescription}
          onKindChange={setKind}
          onProjectChange={handleProjectChange}
          onParentChange={setParentPostId}
          onTitleChange={setTitle}
          onTipChange={setTip}
          onUpdateChange={setUpdate}
          onChoiceChange={(key, checked) =>
            setChoices((current) => ({ ...current, [key]: checked }))
          }
          onAudienceChange={setAudience}
          onPhotoCheckedChange={setPhotoChecked}
          onVideoFileChange={setVideoFile}
          onPosterFileChange={setPosterFile}
          onVideoDescriptionChange={setVideoDescription}
        />
        {showPreview ? (
          <SharePreview
            title={previewTitle}
            snapshot={previewSnapshot}
            sections={previewSectionsForKind}
            media={kind === 'project' ? selectedPhotos : []}
            videoDescription={kind === 'video' ? videoDescription : null}
            error={kind === 'project' ? projectPreviewError : null}
          />
        ) : (
          <SharePreview
            title={previewTitle}
            snapshot={null}
            sections={[]}
            media={[]}
            error={projectPreviewError}
          />
        )}
        <div>
          <Button
            type="submit"
            variant="action"
            size="lg"
            loading={submitting}
            data-testid="share-submit-button"
          >
            {t('share.submit')}
          </Button>
        </div>
      </form>
    </>
  );
}
