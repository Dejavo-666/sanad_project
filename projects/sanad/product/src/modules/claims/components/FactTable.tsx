'use client';

import { useTranslations } from 'next-intl';
import { TriangleAlert } from 'lucide-react';
import { Card, Notice, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import type { FactView } from '../types';
import { FactChip } from './FactChip';

export type FactTableProps = {
  facts: readonly FactView[];
  locale?: LocaleCode;
  className?: string;
};

export function FactTable({ facts, locale, className }: FactTableProps) {
  const t = useTranslations('claims');
  const conflicts = facts.filter((fact) => fact.conflict);
  const conflictValues = Array.from(
    new Set(conflicts.flatMap((fact) => fact.conflictValues)),
  );

  return (
    <div data-testid="fact-table" className={cn(className)}>
      <Section
        id="project-facts"
        title={t('factTable.title')}
        description={t('factTable.description')}
      >
        <div className="flex flex-col gap-3">
          {conflicts.length > 0 ? (
            <Notice
              tone="danger"
              title={t('factTable.conflictTitle')}
              live
            >
              <p className="inline-flex items-start gap-1.5">
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <span>
                  {t('factTable.conflictBody', {
                    values: conflictValues.join(' / '),
                  })}
                </span>
              </p>
            </Notice>
          ) : null}

          {facts.length === 0 ? (
            <Card padding="md">
              <p className="text-sm text-muted">{t('factTable.empty')}</p>
            </Card>
          ) : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {facts.map((fact) => (
                <li key={fact.id}>
                  <FactChip fact={fact} locale={locale} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>
    </div>
  );
}
