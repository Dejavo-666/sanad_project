'use client';

import { BookOpen, FileText, ShieldCheck, User, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Button, TrustBadge } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { TRUST_LEVELS } from '@/lib/trust';
import type {
  Hit,
  SearchGroupKey,
  SearchResult,
  SearchTrust,
} from '../types';
import { SearchText } from './SearchText';

function isTrustLevel(value: SearchTrust): boolean {
  return (TRUST_LEVELS as readonly string[]).includes(value);
}

function TrustLabel({ trust }: { trust: SearchTrust }) {
  const t = useTranslations('search');
  if (isTrustLevel(trust)) {
    return <TrustBadge level={trust as (typeof TRUST_LEVELS)[number]} />;
  }
  if (trust === 'own') {
    return (
      <Badge tone="primary" icon={<User className="h-3.5 w-3.5" />}>
        {t('trust.own')}
      </Badge>
    );
  }
  if (trust === 'shared') {
    return (
      <Badge tone="info" icon={<Users className="h-3.5 w-3.5" />}>
        {t('trust.shared')}
      </Badge>
    );
  }
  return (
    <Badge tone="neutral" icon={<BookOpen className="h-3.5 w-3.5" />}>
      {t('trust.catalog')}
    </Badge>
  );
}

function pageNumber(hit: Hit): number | null {
  const value = hit.meta.page ?? hit.meta.pageFrom;
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : null;
}

function languageTag(hit: Hit): string | null {
  const value = hit.meta.languageTag;
  if (value === 'en' || value === 'ar') return value;
  return null;
}

export type SearchResultsProps = {
  result: SearchResult;
  locale: LocaleCode;
  testId?: string;
  expandedGroups?: ReadonlySet<SearchGroupKey>;
  onShowAll?: (group: SearchGroupKey) => void;
  loadingAll?: boolean;
};

export function SearchResults({
  result,
  locale,
  testId = 'search-results',
  expandedGroups,
  onShowAll,
  loadingAll = false,
}: SearchResultsProps) {
  const t = useTranslations('search');
  void locale;
  const expanded = expandedGroups ?? new Set<SearchGroupKey>();

  return (
    <div className="flex flex-col gap-5" data-testid={testId}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          role="status"
          aria-live="polite"
          data-testid="search-result-count"
          className="text-sm font-medium text-muted"
        >
          {t('resultCount', { count: result.total })}
        </p>
      </div>

      {result.meaningUnavailable && !result.meaningDisabled ? (
        <p className="text-xs text-muted" data-testid="search-ai-off-note">
          {t('aiOffNote')}
        </p>
      ) : null}

      {result.groups.map((group) => {
        const showAll = expanded.has(group.key);
        const visible = showAll ? group.hits : group.hits.slice(0, 3);
        const hasMore = group.hits.length > 3;
        return (
          <section
            key={group.key}
            data-testid={`search-group-${group.key}`}
            className="flex flex-col gap-3 rounded-card border border-line bg-card p-4 text-start"
          >
            <h2 className="text-lg font-semibold text-ink">
              {t(`groups.${group.key}`)}
            </h2>
            <ul className="flex flex-col gap-3">
              {visible.map((hit) => {
                const page = pageNumber(hit);
                const tag = languageTag(hit);
                return (
                  <li
                    key={`${hit.type}:${hit.href}:${hit.title}`}
                    data-testid="search-result"
                    data-hit-type={hit.type}
                    className="flex min-w-0 flex-col gap-1.5 rounded-control border border-line bg-page p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <TrustLabel trust={hit.trust} />
                      {page !== null ? (
                        <Badge tone="neutral" icon={<FileText className="h-3.5 w-3.5" />}>
                          <span dir="auto">{t('pageLabel', { page })}</span>
                        </Badge>
                      ) : null}
                      {tag ? (
                        <Badge tone="info" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                          {t(`languageTag.${tag}`)}
                        </Badge>
                      ) : null}
                    </div>
                    <a
                      href={hit.href}
                      data-testid="search-result-link"
                      className="min-w-0 break-words text-base font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      <span dir="auto">
                        <SearchText text={hit.title} />
                      </span>
                    </a>
                    {hit.snippet ? (
                      <p
                        dir="auto"
                        data-testid="search-result-snippet"
                        className="break-words text-sm text-muted"
                      >
                        <SearchText text={hit.snippet} />
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {hasMore && !showAll && onShowAll ? (
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  loading={loadingAll}
                  data-testid={`search-show-all-${group.key}`}
                  onClick={() => onShowAll(group.key)}
                >
                  <span>{t('showAll')}</span>
                </Button>
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
