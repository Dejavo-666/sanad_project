'use client';

import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  CardContent,
  Input,
  Notice,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import {
  documentSourceToTrustLevel,
  quote,
  type Passage,
} from '../types';
import { DocumentLink } from './DocumentLink';

export type DocumentSearchPanelProps = {
  locale: LocaleCode;
  projectId?: string;
  onOpenPassage?: (documentId: string, page: number) => void;
};

export function DocumentSearchPanel({
  locale,
  projectId,
  onOpenPassage,
}: DocumentSearchPanelProps) {
  const t = useTranslations('documents');

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState<string | null>(null);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      return;
    }

    setSearching(true);
    setError(null);

    try {
      const response = await fetch('/api/documents/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          query: trimmed,
          projectId: projectId ?? undefined,
          limit: 12,
        }),
      });

      if (!response.ok) {
        setError(t('search.error'));
        setSearching(false);
        return;
      }

      const payload = (await response.json()) as { passages?: Passage[] };
      setPassages(payload.passages ?? []);
      setSearchedQuery(trimmed);
      setSearching(false);
    } catch {
      setError(t('search.error'));
      setSearching(false);
    }
  };

  return (
    <div
      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4"
      data-testid="document-search-panel"
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
        role="search"
      >
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            name="manualQuery"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.label')}
            maxLength={500}
            data-testid="document-search-input"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          loading={searching}
          disabled={query.trim().length === 0 || searching}
          data-testid="document-search-submit"
        >
          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{searching ? t('search.searching') : t('search.button')}</span>
        </Button>
      </form>

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      {searchedQuery === null ? (
        <p className="text-sm text-muted">{t('search.emptyPrompt')}</p>
      ) : passages.length === 0 ? (
        <p className="text-sm text-muted" data-testid="document-search-empty">
          {t('search.noResults')}
        </p>
      ) : (
        <div className="flex flex-col gap-3" data-testid="document-search-results">
          <p className="text-xs font-medium text-muted">
            {t('search.resultsCount', { count: passages.length })}
          </p>

          <ul className="flex flex-col gap-3">
            {passages.map((passage, idx) => (
              <li
                key={`${passage.documentId}-${passage.pageFrom}-${idx}`}
                data-testid="document-search-passage"
              >
                <Card padding="sm" className="bg-page">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <TrustBadge
                      level={documentSourceToTrustLevel(passage.sourceType)}
                    />
                    <DocumentLink
                      documentId={passage.documentId}
                      title={passage.title}
                      page={passage.pageFrom}
                      pageTo={passage.pageTo}
                      onOpen={onOpenPassage}
                      data-testid="passage-page-link"
                    />
                  </div>

                  {passage.section ? (
                    <p className="mt-2 text-xs font-semibold text-primary">
                      {t('search.sectionLabel', { section: passage.section })}
                    </p>
                  ) : null}

                  <CardContent className="mt-2">
                    <p dir="auto" className="max-w-[68ch] text-sm text-ink">
                      {quote(passage.text)}
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
