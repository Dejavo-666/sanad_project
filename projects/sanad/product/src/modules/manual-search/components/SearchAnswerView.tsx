'use client';

import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Card } from '@/components/ui';
import {
  annotateManualSearchAnswer,
  type ManualSearchAnswer,
  type ManualSearchLinkView,
} from '../types';
import SuggestionFrames from './SuggestionFrames';

export type SearchAnswerViewProps = {
  answer: ManualSearchAnswer;
  links?: readonly ManualSearchLinkView[];
  testIdPrefix?: string;
  linkKind?: 'manual' | 'supplier';
  renderLinkAction?: (link: ManualSearchLinkView) => ReactNode;
};

function noteTone(link: ManualSearchLinkView): 'success' | 'neutral' | 'info' {
  if (link.note === 'official_site') return 'success';
  if (link.note === 'source_known_after_opening') return 'info';
  return 'neutral';
}

export function SearchAnswerView({
  answer,
  links,
  testIdPrefix = 'manual-search',
  linkKind = 'manual',
  renderLinkAction,
}: SearchAnswerViewProps) {
  const tManual = useTranslations('manualsearch');
  const tRegions = useTranslations('regions');
  const isSupplier = linkKind === 'supplier';
  const resolvedLinks =
    links ?? annotateManualSearchAnswer(answer, []).links;

  const answerLabel = isSupplier
    ? tRegions('suppliers.searchAnswerLabel')
    : tManual('result.answerLabel');
  const linksTitle = isSupplier
    ? tRegions('suppliers.searchLinksTitle')
    : tManual('result.linksTitle');
  const ourNote = isSupplier
    ? tRegions('suppliers.searchOurNote')
    : tManual('result.ourNote');
  const pdfNote = isSupplier
    ? tRegions('suppliers.searchPdfNote')
    : tManual('result.pdfNote');
  const suggestionsTitle = isSupplier
    ? tRegions('suppliers.searchSuggestionsTitle')
    : tManual('suggestions.title');

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-col gap-2"
        data-testid={`${testIdPrefix}-answer`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {answerLabel}
        </p>
        <p
          dir="auto"
          className="max-w-[68ch] whitespace-pre-wrap rounded-control border border-line bg-page p-3 text-sm text-ink"
          data-testid={`${testIdPrefix}-answer-text`}
        >
          {answer.text}
        </p>
      </div>

      {resolvedLinks.length > 0 ? (
        <div
          className="flex flex-col gap-3"
          data-testid={`${testIdPrefix}-links`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {linksTitle}
          </p>
          <ul className="flex flex-col gap-3">
            {resolvedLinks.map((link) => (
              <li key={`${link.url}-${link.index}`}>
                <Card
                  padding="sm"
                  className="flex flex-col gap-2 bg-page"
                  data-testid={`${testIdPrefix}-link-item`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    {link.isSafeHttp ? (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`${testIdPrefix}-link`}
                        dir="ltr"
                        className="inline-flex min-h-11 min-w-0 items-center gap-2 break-all rounded-control px-1 text-sm font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                      >
                        <ExternalLink
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{link.title || link.url}</span>
                      </a>
                    ) : (
                      <span
                        className="break-all text-sm text-muted"
                        data-testid={`${testIdPrefix}-link`}
                        dir="ltr"
                      >
                        {link.title || link.url}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2 border-t border-line pt-2 text-xs text-muted"
                    data-testid={`${testIdPrefix}-link-note`}
                  >
                    <span className="font-semibold text-ink">{ourNote}:</span>
                    <Badge tone={isSupplier ? 'neutral' : noteTone(link)}>
                      {isSupplier
                        ? tRegions('suppliers.searchLinkNote')
                        : tManual(`result.${link.note}`)}
                    </Badge>
                    {link.isPdf ? (
                      <Badge tone="neutral">{pdfNote}</Badge>
                    ) : null}
                  </div>

                  {renderLinkAction && link.isSafeHttp
                    ? renderLinkAction(link)
                    : null}
                </Card>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <SuggestionFrames
        blocks={answer.suggestionsHtml}
        titlePrefix={suggestionsTitle}
        testIdPrefix={testIdPrefix}
      />
    </div>
  );
}

export default SearchAnswerView;
