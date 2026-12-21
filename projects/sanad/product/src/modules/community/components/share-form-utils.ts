import type {
  PostSection,
  ShareChoices,
  ShareSnapshot,
} from '../types';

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
