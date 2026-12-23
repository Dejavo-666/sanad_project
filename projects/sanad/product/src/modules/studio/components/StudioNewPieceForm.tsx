'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  LinkButton,
  Notice,
  Select,
  Textarea,
} from '@/components/ui';
import {
  STUDIO_BATCH_MAX,
  STUDIO_KINDS,
  STUDIO_OBJECTIVES_MAX,
  STUDIO_OBJECTIVES_MIN,
  STUDIO_SOURCES_MAX,
  type StudioKind,
} from '../types';
import { postJson } from '@/modules/plans/components/format';
import { StudioBatchCard } from './StudioBatchCard';

type Named = { en: string; ar: string };

export type StudioNewPieceFormProps = {
  categories: Array<{ slug: string; name: Named }>;
  documents: Array<{ id: string; title: string }>;
  modules: Array<{ slug: string; title: Named; categorySlug: string; level: number }>;
  lessons: Array<{ slug: string; title: Named; categorySlug: string; level: number }>;
};

export type DraftItem = {
  kind: StudioKind;
  categorySlug: string;
  level: number;
  title: Named;
  objectives: { en: string[]; ar: string[] };
  languageFirst: 'en' | 'ar';
  documentIds: string[];
  moduleSlug: string | null;
  replaceLessonSlug: string | null;
};

function lines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function StudioNewPieceForm({
  categories,
  documents,
  modules,
  lessons,
}: StudioNewPieceFormProps) {
  const t = useTranslations('studio');
  const locale = useLocale();
  const loc = locale === 'ar' ? 'ar' : 'en';
  const [kind, setKind] = useState<StudioKind>('lesson');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? '');
  const [level, setLevel] = useState(1);
  const [moduleSlug, setModuleSlug] = useState('');
  const [replaceLessonSlug, setReplaceLessonSlug] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [languageFirst, setLanguageFirst] = useState<'en' | 'ar'>('en');
  const [objectivesEn, setObjectivesEn] = useState('');
  const [objectivesAr, setObjectivesAr] = useState('');
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [items, setItems] = useState<DraftItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const inPlace = (item: { categorySlug: string; level: number }) =>
    item.categorySlug === categorySlug && item.level === level;
  const moduleChoices = modules.filter(inPlace);
  const lessonChoices = lessons.filter(inPlace);
  // The choice is dropped when the field or level no longer fits it.
  const chosenModule = moduleChoices.some((item) => item.slug === moduleSlug) ? moduleSlug : '';
  const chosenLesson = lessonChoices.some((item) => item.slug === replaceLessonSlug)
    ? replaceLessonSlug
    : '';

  const categoryOptions = useMemo(
    () => categories.map((item) => ({ value: item.slug, label: item.name[loc] })),
    [categories, loc],
  );

  const addToList = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (items.length >= STUDIO_BATCH_MAX) {
      setError(t('form.batchFull'));
      return;
    }
    if (!kind || !categorySlug || !titleEn.trim() || !titleAr.trim()) {
      setError(t('form.required'));
      return;
    }
    const enObjectives = lines(objectivesEn);
    const arObjectives = lines(objectivesAr);
    if (
      enObjectives.length < STUDIO_OBJECTIVES_MIN ||
      enObjectives.length > STUDIO_OBJECTIVES_MAX ||
      arObjectives.length < STUDIO_OBJECTIVES_MIN ||
      arObjectives.length > STUDIO_OBJECTIVES_MAX
    ) {
      setError(t('form.objectivesRange'));
      return;
    }
    if (enObjectives.length !== arObjectives.length) {
      setError(t('form.objectivesMatch'));
      return;
    }
    if (kind === 'lesson' && !chosenModule && !chosenLesson) {
      setError(t('form.moduleRequired'));
      return;
    }
    if (selectedDocs.length > STUDIO_SOURCES_MAX) {
      setError(t('form.sourcesMax'));
      return;
    }
    setItems((current) => [
      ...current,
      {
        kind,
        categorySlug,
        level,
        title: { en: titleEn.trim(), ar: titleAr.trim() },
        objectives: { en: enObjectives, ar: arObjectives },
        languageFirst,
        documentIds: selectedDocs,
        moduleSlug: kind === 'lesson' && !chosenLesson ? chosenModule || null : null,
        replaceLessonSlug: kind === 'lesson' ? chosenLesson || null : null,
      },
    ]);
    setTitleEn('');
    setTitleAr('');
    setObjectivesEn('');
    setObjectivesAr('');
    setSelectedDocs([]);
    setMessage(t('form.added'));
  };

  const toggleDoc = (id: string) => {
    setSelectedDocs((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= STUDIO_SOURCES_MAX) {
        setError(t('form.sourcesMax'));
        return current;
      }
      return [...current, id];
    });
  };

  const start = async () => {
    if (items.length === 0) return;
    setBusy(true);
    setError(null);
    const result = await postJson('/api/admin/content', 'POST', { pieces: items });
    setBusy(false);
    if (!result.ok) {
      setError(result.message ?? t('errors.network'));
      return;
    }
    setMessage(null);
    setStarted(true);
    setItems([]);
  };

  if (started) {
    return (
      <Card padding="lg" className="flex flex-col gap-3" data-testid="studio-started">
        <Notice tone="success" live>{t('form.started')}</Notice>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => setStarted(false)}>
            {t('form.startOver')}
          </Button>
          <LinkButton href="/admin/content?tab=pieces" variant="primary">
            {t('review.backToList')}
          </LinkButton>
        </div>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6" data-testid="studio-new-form">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {message ? <Notice tone="info" live>{message}</Notice> : null}
      <Card padding="lg">
        <form onSubmit={addToList} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('form.kind')} required>
              <Select
                value={kind}
                onChange={(event) => setKind(event.target.value as StudioKind)}
                options={STUDIO_KINDS.map((value) => ({
                  value,
                  label: t(`kinds.${value}`),
                }))}
              />
            </Field>
            <Field label={t('form.field')} required>
              <Select
                value={categorySlug}
                onChange={(event) => setCategorySlug(event.target.value)}
                options={categoryOptions}
              />
            </Field>
            <Field label={t('form.level')} required>
              <Select
                value={String(level)}
                onChange={(event) => setLevel(Number(event.target.value))}
                options={[1, 2, 3, 4].map((value) => ({
                  value: String(value),
                  label: String(value),
                }))}
              />
            </Field>
            <Field label={t('form.firstLanguage')} hint={t('form.firstLanguageHelp')}>
              <Select
                value={languageFirst}
                onChange={(event) => setLanguageFirst(event.target.value === 'ar' ? 'ar' : 'en')}
                options={[
                  { value: 'en', label: t('review.english') },
                  { value: 'ar', label: t('review.arabic') },
                ]}
              />
            </Field>
          </div>

          {kind === 'lesson' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('form.module')} hint={moduleChoices.length === 0 ? t('form.noModules') : undefined}>
                <Select
                  value={chosenModule}
                  onChange={(event) => setModuleSlug(event.target.value)}
                  options={[
                    { value: '', label: t('form.chooseModule') },
                    ...moduleChoices.map((item) => ({ value: item.slug, label: item.title[loc] })),
                  ]}
                />
              </Field>
              <Field label={t('form.replaceLesson')} hint={t('form.replaceHelp')}>
                <Select
                  value={chosenLesson}
                  onChange={(event) => setReplaceLessonSlug(event.target.value)}
                  options={[
                    { value: '', label: t('form.newLesson') },
                    ...lessonChoices.map((item) => ({ value: item.slug, label: item.title[loc] })),
                  ]}
                />
              </Field>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('form.titleEn')} required>
              <Input
                value={titleEn}
                onChange={(event) => setTitleEn(event.target.value)}
                placeholder={t('form.titlePlaceholder')}
                maxLength={200}
                dir="ltr"
              />
            </Field>
            <Field label={t('form.titleAr')} required>
              <Input
                value={titleAr}
                onChange={(event) => setTitleAr(event.target.value)}
                placeholder={t('form.titlePlaceholder')}
                maxLength={200}
                dir="rtl"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('form.objectivesIn', { language: t('review.english') })} hint={t('form.objectivesHelp')}>
              <Textarea value={objectivesEn} onChange={(event) => setObjectivesEn(event.target.value)} dir="ltr" rows={4} />
            </Field>
            <Field label={t('form.objectivesIn', { language: t('review.arabic') })} hint={t('form.objectivesHelp')}>
              <Textarea value={objectivesAr} onChange={(event) => setObjectivesAr(event.target.value)} dir="rtl" rows={4} />
            </Field>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-base font-semibold text-ink">{t('form.sources')}</h2>
            <p className="text-sm text-muted">{t('form.sourcesHelp')}</p>
            {documents.length === 0 ? (
              <p className="text-sm text-muted">{t('form.noDocuments')}</p>
            ) : (
              <div className="flex flex-col gap-1">
                {documents.map((doc) => (
                  <Checkbox
                    key={doc.id}
                    checked={selectedDocs.includes(doc.id)}
                    onChange={() => toggleDoc(doc.id)}
                    label={doc.title}
                    disabled={!selectedDocs.includes(doc.id) && selectedDocs.length >= STUDIO_SOURCES_MAX}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="secondary" disabled={items.length >= STUDIO_BATCH_MAX}>
              {t('form.add')}
            </Button>
            <span className="text-sm text-muted">{t('form.batch', { count: items.length })}</span>
          </div>
        </form>
      </Card>

      {items.length > 0 ? (
        <StudioBatchCard
          items={items}
          busy={busy}
          onRemove={(index) => setItems((current) => current.filter((_, i) => i !== index))}
          onStart={() => void start()}
        />
      ) : null}
    </div>
  );
}
