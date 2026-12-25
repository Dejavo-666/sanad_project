'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Camera, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Confidence,
  Field,
  Notice,
  RadioCards,
  Section,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';
import type { LocaleCode, LocalizedText, ProjectKind } from '@/db/schema';
import { Link, useRouter } from '@/i18n/navigation';
import {
  PhotoViewer,
  type PhotoViewerImage,
} from '@/modules/uploads/components/PhotoViewer';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
import type { Upload } from '@/modules/uploads/types';
import { SimilarPanel } from './SimilarPanel';
import {
  PROJECT_KINDS,
  type ProjectCategorySuggestion,
  type SuggestCategoryReason,
} from '../types';

export type NewProjectFormProps = {
  categories: readonly { slug: string; name: LocalizedText }[];
  aiAvailable: boolean;
  initialText?: string;
  initialCategory?: string;
  focusPhoto?: boolean;
  locale: LocaleCode;
};

type SuggestionPhase =
  | { kind: 'idle' }
  | { kind: 'asking' }
  | { kind: 'suggested'; suggestion: ProjectCategorySuggestion }
  | { kind: 'manual'; notice: SuggestCategoryReason | null };

function isProjectKind(value: string): value is ProjectKind {
  return (PROJECT_KINDS as readonly string[]).includes(value);
}

export function NewProjectForm({
  categories,
  aiAvailable,
  initialText = '',
  initialCategory = '',
  focusPhoto = false,
  locale,
}: NewProjectFormProps) {
  const t = useTranslations('projects');
  const { toast } = useToast();
  const router = useRouter();

  const [kind, setKind] = useState<ProjectKind>('repair');
  const [goal, setGoal] = useState(initialText);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<SuggestionPhase>({ kind: 'idle' });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const uploadAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (focusPhoto) {
      uploadAreaRef.current?.scrollIntoView({ block: 'center' });
    }
  }, [focusPhoto]);

  const photoUploads = uploads.filter((upload) => upload.kind === 'image');
  const viewerImages: PhotoViewerImage[] = photoUploads.map((upload) => ({
    id: upload.id,
    src: upload.url,
    alt: upload.originalName,
    width: upload.width,
    height: upload.height,
  }));

  const manualNoticeMessage = (notice: SuggestCategoryReason): string | null => {
    switch (notice) {
      case 'ai_unavailable':
        return t('new.aiUnavailable');
      case 'budget_reached':
        return t('new.budgetReached');
      case 'ai_failed':
        return t('new.suggestFailed');
      case 'category_outside_list':
        return t('new.suggestInvalid');
      default:
        return null;
    }
  };

  const readErrorMessage = async (response: Response): Promise<string> => {
    try {
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (payload.error?.message) {
        return payload.error.message;
      }
    } catch {
      // Use fallback message.
    }
    return t('detail.loadError');
  };

  const createProject = async (payload: {
    categorySlug: string;
    title?: string;
    kind: ProjectKind;
  }): Promise<void> => {
    setFormError(null);
    setCreating(true);

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          goal: goal.trim(),
          kind: payload.kind,
          categorySlug:
            payload.categorySlug.length > 0 ? payload.categorySlug : null,
          title: payload.title ?? null,
        }),
      });

      if (!response.ok) {
        setFormError(await readErrorMessage(response));
        setCreating(false);
        return;
      }

      const { project } = (await response.json()) as {
        project: { id: string };
      };

      if (uploads.length > 0) {
        const attachResponse = await fetch(
          `/api/projects/${project.id}/uploads`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-locale': locale,
            },
            body: JSON.stringify({ uploadIds: uploads.map((u) => u.id) }),
          },
        );
        if (!attachResponse.ok) {
          // The project exists; attaching files can be retried from the
          // project page, so continue to it and surface what happened.
          toast({
            tone: 'info',
            title: t('new.attachFailedTitle'),
            description: await readErrorMessage(attachResponse),
          });
        }
      }

      router.push(`/projects/${project.id}`);
    } catch {
      setFormError(t('detail.loadError'));
      setCreating(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (goal.trim().length === 0) {
      setFormError(t('new.goalRequired'));
      return;
    }

    if (categorySlug.length > 0) {
      await createProject({ categorySlug, kind });
      return;
    }

    if (!aiAvailable) {
      setSuggestion({ kind: 'manual', notice: 'ai_unavailable' });
      return;
    }

    setSuggestion({ kind: 'asking' });
    try {
      const response = await fetch('/api/projects/suggest-category', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          goal: goal.trim(),
          uploadIds: uploads.map((u) => u.id),
        }),
      });

      if (!response.ok) {
        setFormError(await readErrorMessage(response));
        setSuggestion({ kind: 'idle' });
        return;
      }

      const result = (await response.json()) as {
        suggestion: ProjectCategorySuggestion | null;
        reason: SuggestCategoryReason;
      };

      if (result.suggestion) {
        setSuggestion({ kind: 'suggested', suggestion: result.suggestion });
      } else {
        setSuggestion({ kind: 'manual', notice: result.reason });
      }
    } catch {
      setSuggestion({ kind: 'manual', notice: 'ai_failed' });
    }
  };

  const kindOptions = PROJECT_KINDS.map((value) => ({
    value,
    label: t(`new.kinds.${value}.label`),
    description: t(`new.kinds.${value}.description`),
  }));

  const showCategorySelect =
    categorySlug.length > 0 || suggestion.kind === 'manual';

  const createDisabled =
    creating ||
    suggestion.kind === 'asking' ||
    (showCategorySelect && categorySlug.length === 0);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6"
      noValidate
      data-testid="new-project-form"
    >
      {focusPhoto ? (
        <Notice tone="info" title={t('new.photoNoticeTitle')}>
          {t('new.photoHint')}
        </Notice>
      ) : null}

      <Section
        id="new-project-kind"
        title={t('new.questionLabel')}
        description={t('new.kindDescription')}
      >
        <RadioCards
          name="new-project-kind"
          value={kind}
          onValueChange={(value) => {
            if (isProjectKind(value)) {
              setKind(value);
            }
          }}
          columns={2}
          options={kindOptions}
        />
        <p className="rounded-control border border-line bg-page p-3 text-sm text-muted">
          {t(`new.kinds.${kind}.examples`)}
        </p>
      </Section>

      <Section
        id="new-project-goal"
        title={t('new.goalLabel')}
        description={t('new.goalHint')}
      >
        <Field label={t('new.goalLabel')} error={formError ?? undefined} required>
          {(control) => (
            <Textarea
              id={control.id}
              name="goal"
              rows={4}
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              placeholder={t('new.goalPlaceholder')}
              maxLength={5000}
              required={control.required}
              aria-describedby={control.describedBy}
              aria-invalid={control.invalid || undefined}
            />
          )}
        </Field>
      </Section>

      <SimilarPanel
        locale={locale}
        text={goal}
        categorySlug={categorySlug || null}
        mode="new"
      />

      <div ref={uploadAreaRef}>
        <Section
          id="new-project-photos"
          title={t('new.photosLabel')}
          description={t('new.photosHint')}
        >
          {uploadError ? (
            <p role="alert" className="mb-3 text-sm font-medium text-danger">
              {uploadError}
            </p>
          ) : null}

          <UploadButton
            kinds={['image', 'document']}
            onUploaded={(upload) => {
              setUploads((current) => [...current, upload]);
            }}
            onError={(message) => {
              setUploadError(message);
            }}
          />

          {uploads.length > 0 ? (
            <div className="mt-4">
              <UploadGrid
                uploads={uploads}
                onRemove={(upload) => {
                  setUploads((current) =>
                    current.filter((entry) => entry.id !== upload.id),
                  );
                }}
                onOpen={(upload) => {
                  const index = photoUploads.findIndex(
                    (entry) => entry.id === upload.id,
                  );
                  if (index >= 0) {
                    setViewerIndex(index);
                    setViewerOpen(true);
                  }
                }}
              />
            </div>
          ) : null}
        </Section>
      </div>

      <Section
        id="new-project-field"
        title={t('new.fieldSectionTitle')}
        description={t('new.fieldSectionDescription')}
      >
        {suggestion.kind === 'suggested' ? (
          <Card padding="lg" data-testid="category-suggestion">
            <CardHeader>
              <h3 className="text-lg font-semibold text-ink">
                {t('new.suggestionTitle')}
              </h3>
            </CardHeader>
            <CardContent className="mt-2 flex flex-col gap-3">
              <p className="text-base text-ink">
                {t('new.suggestionBody', {
                  category: suggestion.suggestion.categoryName[locale],
                })}
              </p>
              {/* The suggestion is 0 to 1; Confidence takes 0 to 100. */}
              <Confidence value={suggestion.suggestion.confidence * 100} />
              <p className="text-sm text-muted">
                {t('new.suggestionTitleLabel', {
                  title: suggestion.suggestion.title,
                })}
              </p>
              <p className="text-sm text-muted">
                {t('new.suggestionKindLabel', {
                  kind: t(`kind.${suggestion.suggestion.kind}`),
                })}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="action"
                  loading={creating}
                  onClick={() =>
                    void createProject({
                      categorySlug: suggestion.suggestion.categorySlug,
                      title: suggestion.suggestion.title,
                      kind: suggestion.suggestion.kind,
                    })
                  }
                >
                  <span>{t('new.useSuggestion')}</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setSuggestion({ kind: 'manual', notice: null })
                  }
                >
                  <span>{t('new.chooseOwn')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {suggestion.kind === 'asking' ? (
          <p className="text-sm text-muted" role="status">
            {t('new.suggesting')}
          </p>
        ) : null}

        {suggestion.kind === 'manual' && suggestion.notice ? (
          <Notice tone="info">{manualNoticeMessage(suggestion.notice)}</Notice>
        ) : null}

        {suggestion.kind === 'idle' && categorySlug.length === 0 ? (
          <p className="text-sm text-muted">{t('new.fieldHint')}</p>
        ) : null}

        {showCategorySelect ? (
          <Field
            label={t('new.fieldLabel')}
            required={suggestion.kind === 'manual'}
            hint={
              categorySlug.length === 0
                ? t('new.titleFallbackHint')
                : undefined
            }
          >
            {(control) => (
              <Select
                id={control.id}
                name="category"
                value={categorySlug}
                onChange={(event) => setCategorySlug(event.target.value)}
                placeholder={t('new.fieldPlaceholder')}
                options={categories.map((entry) => ({
                  value: entry.slug,
                  label: entry.name[locale],
                }))}
                required={control.required}
                aria-describedby={control.describedBy}
                aria-invalid={control.invalid || undefined}
              />
            )}
          </Field>
        ) : null}

        {categorySlug.length > 0 && suggestion.kind === 'idle' ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted">
              {t('new.fieldChosen', {
                category:
                  categories.find((entry) => entry.slug === categorySlug)?.name[
                    locale
                  ] ?? categorySlug,
              })}
            </p>
            <Button
              type="button"
              variant="quiet"
              onClick={() => setCategorySlug('')}
            >
              <span>{t('new.changeField')}</span>
            </Button>
          </div>
        ) : null}
      </Section>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center rounded-control px-4 text-sm font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
        >
          {t('new.cancel')}
        </Link>
        {suggestion.kind !== 'suggested' ? (
          <Button
            type="submit"
            variant="action"
            size="lg"
            loading={creating}
            disabled={createDisabled}
          >
            {suggestion.kind === 'asking' ? (
              <Camera aria-hidden="true" className="h-5 w-5 shrink-0" />
            ) : (
              <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
            )}
            <span>{creating ? t('new.creating') : t('new.createButton')}</span>
          </Button>
        ) : null}
      </div>

      <PhotoViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={viewerImages}
        index={viewerIndex}
        onIndexChange={setViewerIndex}
      />
    </form>
  );
}
