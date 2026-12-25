'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  LinkButton,
  Notice,
  Select,
  Tech,
} from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import type { PictureCredit } from '@/modules/academy/types';
import type {
  LessonEditorLocale,
  LessonMissingPictureItem,
  MissingPicturesFieldCount,
  MissingPicturesResult,
} from '../types';
import { uploadPictureFile } from './media-upload';
import {
  PicturesImportPanel,
  type PicturesImportState,
} from './PicturesImportPanel';

export type PicturesWantedData = {
  items: LessonMissingPictureItem[];
  totalPictures: number;
  addedPictures: number;
  missingPictures: number;
  filteredPictures: number;
  filteredMissingPictures: number;
  page: number;
  pageSize: number;
  totalPages: number;
  field: string | null;
  locale: LessonEditorLocale;
  groups: MissingPicturesResult['groups'];
  fields: MissingPicturesFieldCount[];
};

type PicturesWantedClientProps = {
  initial: PicturesWantedData;
  importState: PicturesImportState;
  locale: LessonEditorLocale;
};

export function PicturesWantedClient({
  initial,
  importState,
  locale,
}: PicturesWantedClientProps) {
  const t = useTranslations('lessonEditor');
  const router = useRouter();
  const [attachedNotice, setAttachedNotice] = useState<string | null>(null);
  const [errorBySlot, setErrorBySlot] = useState<Record<string, string>>({});
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [creditBySlot, setCreditBySlot] = useState<Record<string, PictureCredit>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const keyFor = (item: LessonMissingPictureItem) => `${item.lesson.slug}:${item.slot}`;
  const buildHref = (page: number): string => {
    const params = new URLSearchParams();
    if (initial.field) params.set('field', initial.field);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return `/admin/lesson-pictures${query ? `?${query}` : ''}`;
  };

  const handleFile = async (item: LessonMissingPictureItem, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const key = keyFor(item);
    const credit = creditBySlot[key] ?? 'photo';
    setUploadingKey(key);
    setErrorBySlot((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setAttachedNotice(null);
    try {
      const uploadId = await uploadPictureFile(file, locale);
      const response = await fetch('/api/admin/lesson-pictures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ slug: item.lesson.slug, slot: item.slot, uploadId, credit }),
      });
      if (!response.ok) {
        setErrorBySlot((previous) => ({ ...previous, [key]: t('picturesWanted.uploadFailed') }));
        return;
      }
      setAttachedNotice(t('picturesWanted.attached'));
      router.refresh();
    } catch (error) {
      console.error('picture upload failed', error);
      setErrorBySlot((previous) => ({ ...previous, [key]: t('picturesWanted.uploadFailed') }));
    } finally {
      setUploadingKey(null);
    }
  };

  const creditOptions = [
    { value: 'photo', label: t('picturesWanted.creditPhoto') },
    { value: 'drawing', label: t('picturesWanted.creditDrawing') },
    { value: 'ai_illustration', label: t('picturesWanted.creditAi') },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PicturesImportPanel
        ready={importState.ready}
        initialJob={importState.job}
        locale={locale}
      />
      <Card padding="md" className="flex flex-col gap-2">
        <p className="text-lg font-semibold text-ink" data-testid="pictures-wanted-counts">
          <Tech>
            {t('picturesWanted.counts', {
              added: initial.addedPictures,
              total: initial.totalPictures,
            })}
          </Tech>
        </p>
        <p className="text-sm text-muted">
          <Tech>
            {t('picturesWanted.totalSlots', {
              missing: initial.missingPictures,
              total: initial.totalPictures,
            })}
          </Tech>
        </p>
      </Card>

      {attachedNotice ? <Notice tone="success" live>{attachedNotice}</Notice> : null}

      {initial.items.length === 0 ? (
        <Notice tone="info">
          {initial.field
            ? t('picturesWanted.emptyFiltered')
            : t('picturesWanted.empty')}
        </Notice>
      ) : (
        <div className="flex flex-col gap-6">
          {initial.groups.map((fieldGroup) => (
            <section key={fieldGroup.field.slug} className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-ink">
                {fieldGroup.field.name[locale] || fieldGroup.field.slug}
              </h2>
              {fieldGroup.courses.map((courseGroup) => (
                <div key={courseGroup.course.id} className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-primary">
                    {courseGroup.course.title[locale] || courseGroup.course.slug}
                  </h3>
                  {courseGroup.lessons.map((lessonGroup) => (
                    <Card key={lessonGroup.lesson.id} padding="md" className="flex flex-col gap-4">
                      <h4 className="text-base font-semibold text-ink">
                        {lessonGroup.lesson.title[locale] || lessonGroup.lesson.slug}
                      </h4>
                      <ul className="flex flex-col gap-4">
                        {lessonGroup.items.map((item) => {
                          const key = keyFor(item);
                          const uploading = uploadingKey === key;
                          const credit = creditBySlot[key] ?? 'photo';
                          const slotLabel =
                            item.kind === 'image'
                              ? t('picturesWanted.slotImage')
                              : t('picturesWanted.slotStep', { step: (item.step ?? 0) + 1 });
                          return (
                            <li
                              key={key}
                              data-testid="wanted-picture"
                              data-slot={item.slot}
                              className="flex flex-col gap-3 rounded-control border border-line p-3"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge tone="neutral">
                                  <Tech>{slotLabel}</Tech>
                                </Badge>
                                <span className="break-words text-xs text-muted">
                                  <Tech>{item.path}</Tech>
                                </span>
                              </div>
                              <div className="flex flex-col gap-1">
                                <p className="text-sm font-medium text-ink">{t('picturesWanted.brief')}</p>
                                <p className="text-sm text-muted">
                                  {item.briefs[locale] || item.brief || item.briefs[locale === 'en' ? 'ar' : 'en']}
                                </p>
                              </div>
                              <div className="flex flex-col gap-1">
                                <p className="text-sm font-medium text-ink">{t('picturesWanted.alt')}</p>
                                <p className="text-sm text-muted">
                                  {item.altTexts[locale] || item.alt || item.altTexts[locale === 'en' ? 'ar' : 'en']}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-end gap-2">
                                <label className="flex min-w-[180px] flex-col gap-1 text-sm">
                                  <span className="font-medium text-ink">
                                    {t('picturesWanted.creditLabel')}
                                  </span>
                                  <Select
                                    value={credit}
                                    options={creditOptions}
                                    onChange={(event) => {
                                      const value = event.target.value;
                                      const nextCredit: PictureCredit =
                                        value === 'drawing' || value === 'ai_illustration'
                                          ? value
                                          : 'photo';
                                      setCreditBySlot((previous) => ({
                                        ...previous,
                                        [key]: nextCredit,
                                      }));
                                    }}
                                  />
                                </label>
                                <input
                                  ref={(node) => {
                                    inputRefs.current[key] = node;
                                  }}
                                  data-testid="wanted-picture-input"
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
                                  className="hidden"
                                  tabIndex={-1}
                                  onChange={(event) => void handleFile(item, event)}
                                />
                                <Button
                                  type="button"
                                  variant="primary"
                                  loading={uploading}
                                  onClick={() => inputRefs.current[key]?.click()}
                                >
                                  <ImagePlus className="h-4 w-4" />
                                  <span>
                                    {uploading
                                      ? t('picturesWanted.uploading')
                                      : t('picturesWanted.upload')}
                                  </span>
                                </Button>
                              </div>
                              {errorBySlot[key] ? (
                                <Notice tone="danger" live>
                                  {errorBySlot[key]}
                                </Notice>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </Card>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      )}

      <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          {initial.page > 1 ? (
            <LinkButton href={buildHref(initial.page - 1)} variant="secondary" size="md">
              {t('picturesWanted.previous')}
            </LinkButton>
          ) : null}
        </div>
        <p className="text-sm text-muted">
          <Tech>
            {t('picturesWanted.page', { page: initial.page, total: initial.totalPages })}
          </Tech>
        </p>
        <div>
          {initial.page < initial.totalPages ? (
            <LinkButton href={buildHref(initial.page + 1)} variant="secondary" size="md">
              <Plus className="h-4 w-4" />
              <span>{t('picturesWanted.next')}</span>
            </LinkButton>
          ) : null}
        </div>
      </nav>
    </div>
  );
}
