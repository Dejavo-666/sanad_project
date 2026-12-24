'use client';

import { useTranslations } from 'next-intl';
import { Badge, Notice } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  diagramSpecSchema,
  sanitizePhotoMarks,
  type IllustrationSpec,
  type ManualPageSpec,
  type VisualView,
} from '../types';
import { AnnotatedPhoto } from './AnnotatedPhoto';
import { Diagram } from './Diagram';
import { Illustration } from './Illustration';
import { ManualPage } from './ManualPage';

export type VisualCardProps = {
  visual: VisualView;
  projectId?: string;
  readOnly?: boolean;
  locale?: string;
  className?: string;
  immediate?: boolean;
};

const KIND_TONE = {
  annotated_photo: 'info',
  manual_page: 'primary',
  diagram: 'primary',
  illustration: 'neutral',
} as const;

export function VisualCard({
  visual,
  projectId,
  readOnly = false,
  locale = 'en',
  className,
  immediate = false,
}: VisualCardProps) {
  const t = useTranslations('visuals');
  const kindLabel = t(`kinds.${visual.kind}`);
  const headingId = `visual-${visual.id}-heading`;
  const errorCode = visual.errorCode;
  const failureText =
    errorCode === 'budget_reached'
      ? t('budgetExplanation')
      : errorCode === 'ai_unavailable' || errorCode === 'no_key'
        ? t('aiUnavailable')
        : visual.kind === 'illustration'
          ? t('illustration.failed')
          : t('failed');

  let content = null;
  if (visual.status === 'pending') {
    content = (
      <div
        data-testid="visual-pending"
        className="flex min-h-24 items-center justify-center rounded-control border border-dashed border-line bg-page p-4 text-center text-sm text-muted"
      >
        {t('pending')}
      </div>
    );
  } else if (visual.status === 'failed') {
    content = (
      <Notice tone={errorCode === 'budget_reached' ? 'warning' : 'danger'}>
        {failureText}
      </Notice>
    );
  } else if (visual.kind === 'annotated_photo') {
    const uploadId = visual.uploadId;
    const marks = sanitizePhotoMarks(
      (visual.spec as { marks?: unknown } | null)?.marks,
    );
    content =
      uploadId && marks.length > 0 ? (
        <AnnotatedPhoto
          uploadId={uploadId}
          marks={marks}
          hiddenMarks={visual.hiddenMarks}
          locale={locale}
          projectId={projectId}
          visualId={visual.id}
          readOnly={readOnly}
          immediate={immediate}
        />
      ) : (
        <Notice tone="warning">{t('failed')}</Notice>
      );
  } else if (visual.kind === 'diagram') {
    const parsed = diagramSpecSchema.safeParse(visual.spec);
    content = parsed.success ? (
      <Diagram
        spec={parsed.data}
        locale={locale}
        heading={visual.label ?? undefined}
      />
    ) : (
      <Notice tone="danger">{t('failed')}</Notice>
    );
  } else if (visual.kind === 'manual_page') {
    const spec = (visual.spec ?? {}) as Partial<ManualPageSpec>;
    content =
      typeof spec.documentId === 'string' &&
      typeof spec.page === 'number' &&
      Number.isInteger(spec.page) &&
      spec.page >= 1 ? (
        <ManualPage
          documentId={spec.documentId}
          page={spec.page}
          title={spec.title ?? visual.label ?? undefined}
          mime={spec.mime}
        />
      ) : (
        <Notice tone="warning">{t('failed')}</Notice>
      );
  } else if (visual.kind === 'illustration') {
    const spec = (visual.spec ?? {}) as Partial<IllustrationSpec>;
    content = (
      <Illustration
        uploadId={visual.uploadId}
        alt={spec.alt}
        status={visual.status}
        errorCode={errorCode}
        locale={locale}
        immediate={immediate}
      />
    );
  }

  return (
    <article
      data-testid={`visual-card-${visual.kind}`}
      data-visual-id={visual.id}
      data-visual-kind={visual.kind}
      data-visual-status={visual.status}
      aria-labelledby={headingId}
      className={cn(
        'flex flex-col gap-3 rounded-card border border-line bg-card p-4',
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={headingId} className="text-base font-semibold text-ink">
          {visual.label?.trim() ||
            (visual.kind === 'diagram' ? t('kinds.diagram') : kindLabel)}
        </h3>
        <Badge tone={KIND_TONE[visual.kind]}>{kindLabel}</Badge>
      </header>
      {content}
    </article>
  );
}

export default VisualCard;
