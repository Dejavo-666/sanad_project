'use client';

import { useEffect, useMemo, useState } from 'react';
import { History, Play, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  LinkButton,
  Notice,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link, useRouter } from '@/i18n/navigation';
import {
  type RecordOutcome,
  type SimilarMatch,
  type SimilarProductInput,
} from '@/modules/records/types';

export type SimilarPanelProps = {
  locale: LocaleCode;
  text?: string;
  categorySlug?: string | null;
  product?: SimilarProductInput | null;
  excludeProjectId?: string | null;
  mode?: 'new' | 'project';
  initialResults?: {
    own: SimilarMatch[];
    community: SimilarMatch[];
  } | null;
};

type SimilarResponse = {
  results?: SimilarMatch[];
  matches?: SimilarMatch[];
  own?: SimilarMatch[];
  community?: SimilarMatch[];
};

function outcomeTone(
  outcome: string,
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  switch (outcome) {
    case 'solved':
      return 'success';
    case 'partly':
      return 'warning';
    case 'not_solved':
      return 'danger';
    case 'handed_to_professional':
      return 'info';
    default:
      return 'neutral';
  }
}

function formatDate(value: string, locale: LocaleCode): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10);
  }
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return value.slice(0, 10);
  }
}

function isRecordOutcome(value: string): value is RecordOutcome {
  return (
    value === 'solved' ||
    value === 'partly' ||
    value === 'not_solved' ||
    value === 'handed_to_professional'
  );
}

export function SimilarPanel({
  locale,
  text = '',
  categorySlug = null,
  product = null,
  excludeProjectId = null,
  mode = 'new',
  initialResults = null,
}: SimilarPanelProps) {
  const t = useTranslations('records');
  const router = useRouter();
  const [own, setOwn] = useState<SimilarMatch[]>(initialResults?.own ?? []);
  const [community, setCommunity] = useState<SimilarMatch[]>(
    initialResults?.community ?? [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [startingId, setStartingId] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  const productKey = useMemo(() => JSON.stringify(product ?? null), [product]);

  useEffect(() => {
    const trimmed = text.trim();
    const shouldSearch = trimmed.length >= 3 || Boolean(product?.model);
    if (!shouldSearch) {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) {
        return;
      }
      setLoading(true);
      setError(null);
      void fetch('/api/records/similar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          text: trimmed.length > 0 ? trimmed.slice(0, 5000) : (product?.model ?? 'record'),
          product,
          categorySlug: categorySlug || null,
          excludeProjectId: excludeProjectId || null,
        }),
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error('similar_failed');
          }
          const payload = (await response.json()) as SimilarResponse;
          if (cancelled) {
            return;
          }
          const ownResults = Array.isArray(payload.own)
            ? payload.own
            : Array.isArray(payload.results)
              ? payload.results.filter((match) => match.source === 'own')
              : [];
          const communityResults = Array.isArray(payload.community)
            ? payload.community
            : Array.isArray(payload.results)
              ? payload.results.filter((match) => match.source === 'community')
              : [];
          setOwn(ownResults);
          setCommunity(communityResults);
          setLoading(false);
        })
        .catch(() => {
          if (!cancelled) {
            setError(t('similar.error'));
            setLoading(false);
          }
        });
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    text,
    categorySlug,
    product,
    productKey,
    excludeProjectId,
    locale,
    t,
  ]);

  const searchActive = text.trim().length >= 3 || Boolean(product?.model);
  const visibleOwn = searchActive
    ? own.filter((match) => !dismissed.has(match.id))
    : [];
  const visibleCommunity = searchActive
    ? community.filter((match) => !dismissed.has(match.id))
    : [];

  const startFrom = async (match: SimilarMatch) => {
    if (!match.projectId) {
      return;
    }
    setStartError(null);
    setStartingId(match.id);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(match.projectId)}/start-from`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify(
            mode === 'new' && text.trim().length > 0
              ? { goal: text.trim().slice(0, 5000) }
              : {},
          ),
        },
      );
      if (!response.ok) {
        setStartError(t('similar.startFailed'));
        setStartingId(null);
        return;
      }
      const payload = (await response.json()) as {
        project?: { id?: string };
      };
      const projectId = payload.project?.id;
      setStartingId(null);
      if (projectId) {
        router.push(`/projects/${projectId}`);
        router.refresh();
      }
    } catch {
      setStartError(t('similar.startFailed'));
      setStartingId(null);
    }
  };

  const dismiss = (match: SimilarMatch) => {
    setDismissed((current) => {
      const next = new Set(current);
      next.add(match.id);
      return next;
    });
  };

  if (visibleOwn.length === 0 && visibleCommunity.length === 0) {
    if (!loading && !error) {
      return null;
    }
    if (error) {
      return (
        <div data-testid="similar-panel">
          <Notice tone="warning" live>
            {error}
          </Notice>
        </div>
      );
    }
    return null;
  }

  const renderMatch = (match: SimilarMatch) => {
    const matchKey = match.id;
    const communityPostId =
      match.source === 'community' && match.id.startsWith('post:')
        ? match.id.slice('post:'.length)
        : null;
    return (
      <Card
        key={`${match.source}-${matchKey}`}
        as="article"
        padding="md"
        data-testid={`similar-match-${matchKey}`}
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          {match.youRepairedBefore ? (
            <Badge tone="success" icon={<History className="h-3.5 w-3.5" />}>
              {t('similar.youRepairedBefore')}
            </Badge>
          ) : null}
          {match.didNotWork ? (
            <Badge tone="warning">{t('similar.didNotHelp')}</Badge>
          ) : null}
          <Badge tone={outcomeTone(match.outcome)}>
            {isRecordOutcome(match.outcome)
              ? t(`outcomes.${match.outcome}`)
              : match.outcome}
          </Badge>
          <span className="text-xs text-muted">
            {formatDate(match.date, locale)}
          </span>
        </div>

        <h4 className="text-base font-semibold text-ink">{match.title}</h4>

        <div className="grid grid-cols-1 gap-2 text-sm text-ink sm:grid-cols-2">
          <div>
            <p className="font-semibold text-muted">{t('similar.fault')}</p>
            <p>{match.fault}</p>
          </div>
          {match.solution ? (
            <div>
              <p className="font-semibold text-muted">{t('similar.solution')}</p>
              <p>{match.solution}</p>
            </div>
          ) : null}
        </div>

        {match.parts.length > 0 ? (
          <div className="text-sm text-ink">
            <p className="font-semibold text-muted">{t('similar.parts')}</p>
            <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
              {match.parts.map((part, index) => (
                <li key={`${matchKey}-part-${index}`}>
                  <span>{part.name}</span>
                  {part.spec ? (
                    <>
                      {' — '}
                      <Tech>{part.spec}</Tech>
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {match.rating !== null ? (
          <p className="text-sm text-muted">
            {t('similar.rating')}:{' '}
            <Tech>{t('similar.ratingValue', { rating: match.rating })}</Tech>
          </p>
        ) : (
          <p className="text-sm text-muted">
            {t('similar.rating')}: {t('similar.noRating')}
          </p>
        )}

        {match.photos.length > 0 ? (
          <div>
            <p className="text-sm font-semibold text-muted">
              {t('similar.photos')}
            </p>
            <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {match.photos.map((photo) => (
                <li
                  key={`${matchKey}-photo-${photo.id}`}
                  className="overflow-hidden rounded-control border border-line bg-page"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
                  <img
                    src={photo.thumbUrl ?? photo.url}
                    alt={photo.name}
                    width={400}
                    height={400}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          {communityPostId ? (
            <LinkButton
              href={`/community/${communityPostId}`}
              variant="secondary"
              data-testid={`similar-open-post-${communityPostId}`}
            >
              {t('similar.open')}
            </LinkButton>
          ) : null}
          {match.projectId ? (
            <LinkButton
              href={`/projects/${match.projectId}`}
              variant="secondary"
              data-testid={`similar-open-${match.projectId}`}
            >
              {t('similar.open')}
            </LinkButton>
          ) : null}
          {match.projectId ? (
            <Button
              variant="primary"
              loading={startingId === match.id}
              disabled={startingId !== null && startingId !== match.id}
              onClick={() => void startFrom(match)}
              data-testid={`similar-start-${match.projectId}`}
            >
              <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {startingId === match.id
                  ? t('similar.starting')
                  : t('similar.startFrom')}
              </span>
            </Button>
          ) : null}
          <Button
            variant="quiet"
            onClick={() => dismiss(match)}
            data-testid={`similar-not-same-${matchKey}`}
          >
            <X aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('similar.notSame')}</span>
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <section
      className="flex flex-col gap-4"
      data-testid="similar-panel"
      aria-label={t('similar.fromYourRecords')}
    >
      {startError ? (
        <Notice tone="warning" live>
          {startError}
        </Notice>
      ) : null}
      {loading && visibleOwn.length === 0 && visibleCommunity.length === 0 ? (
        <p className="text-sm text-muted" role="status">
          {t('similar.loading')}
        </p>
      ) : null}
      {visibleOwn.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-ink">
            {t('similar.fromYourRecords')}
          </h3>
          <div className="flex flex-col gap-3">
            {visibleOwn.map(renderMatch)}
          </div>
        </div>
      ) : null}
      {visibleCommunity.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-ink">
            {t('similar.verifiedCommunity')}
          </h3>
          <div className="flex flex-col gap-3">
            {visibleCommunity.map(renderMatch)}
          </div>
        </div>
      ) : null}
      {visibleOwn.length > 0 ? (
        <p className="text-xs text-muted">
          <Link href="/projects" className="underline">
            {t('sources.yourRecords')}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
