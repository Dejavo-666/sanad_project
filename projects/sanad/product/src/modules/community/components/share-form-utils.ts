import { formatModerationDate } from '@/modules/moderation/format';
import type {
  CommunityMediaView,
  PostSection,
  ShareChoices,
  ShareSnapshot,
} from '../types';

type Translate = (key: string, values?: Record<string, string | number>) => string;

export type ShareErrorPayload = {
  error?: {
    code?: string;
    message?: string;
    details?: { detail?: string; until?: string };
  };
};

export function mapShareError(
  payload: ShareErrorPayload | null,
  opts: {
    locale: 'en' | 'ar';
    t: Translate;
    tModeration: Translate;
    fallback: string;
  },
): string {
  const { locale, t, tModeration, fallback } = opts;
  const detail = payload?.error?.details?.detail;
  if (detail === 'sharing_suspended') {
    return tModeration('errors.sharingSuspended', {
      until: formatModerationDate(locale, payload?.error?.details?.until),
    });
  }
  if (detail === 'rules_required') {
    return tModeration('errors.rulesRequired');
  }
  switch (detail) {
    case 'post_daily_limit':
      return t('share.dailyLimit');
    case 'photo_reminder_needed':
      return t('share.photoReminderNeeded');
    case 'audience_required':
      return t('share.audienceNeeded');
    case 'video_description_needed':
      return t('share.video.descriptionNeeded');
    case 'too_long':
      return t('share.video.tooLong', { seconds: 60 });
    case 'too_large':
    case 'file_too_large':
      return t('share.video.tooBig', { megabytes: 50 });
    case 'wrong_type':
      return t('share.video.wrongType');
    case 'unknown_length':
      return t('share.video.unknownLength');
    case 'poster_needed':
    case 'poster_invalid':
      return t('share.video.posterNeeded');
    case 'blocked':
      return t('errors.blocked');
    default:
      if (payload?.error?.code === 'rate_limited') return t('limits.rateLimited');
      if (payload?.error?.code === 'forbidden') return t('errors.notAllowed');
      return payload?.error?.message ?? fallback;
  }
}

export type ShareProjectOption = {
  id: string;
  title: string;
  status: string;
};

export type SharePhotoOption = {
  id: string;
  role: 'before' | 'after';
  url: string;
  thumbUrl: string | null;
  mime: string;
  width: number | null;
  height: number | null;
};

export const FIELD_CHOICES = [
  { key: 'description', labelKey: 'share.fields.description' },
  { key: 'beforePhotos', labelKey: 'share.fields.beforePhotos' },
  { key: 'afterPhotos', labelKey: 'share.fields.afterPhotos' },
  { key: 'steps', labelKey: 'share.fields.steps' },
  { key: 'tools', labelKey: 'share.fields.tools' },
  { key: 'problems', labelKey: 'share.fields.problems' },
  { key: 'notes', labelKey: 'share.fields.notes' },
  { key: 'product', labelKey: 'share.fields.product' },
  { key: 'facts', labelKey: 'share.fields.facts' },
] as const satisfies ReadonlyArray<{
  key: keyof ShareChoices;
  labelKey: string;
}>;

export function selectedSharePhotos(
  kind: 'project' | 'video' | 'tip' | 'progress',
  projectId: string,
  projectPhotos: Record<string, SharePhotoOption[]>,
  choices: ShareChoices,
): CommunityMediaView[] {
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
}

export function previewSections(snapshot: ShareSnapshot | null): PostSection[] {
  if (!snapshot) return [];
  const sections: PostSection[] = [{ key: 'result' }];
  if ('description' in snapshot) sections.push({ key: 'description' });
  for (const key of [
    'beforePhotos',
    'afterPhotos',
    'steps',
    'tools',
    'problems',
    'notes',
    'product',
    'facts',
  ] as const) {
    if (key in snapshot && snapshot[key as keyof ShareSnapshot] !== undefined) {
      sections.push({ key });
    }
  }
  return sections;
}
