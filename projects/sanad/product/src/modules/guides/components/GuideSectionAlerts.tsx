'use client';

import { FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Notice } from '@/components/ui';
import { LimitNotice } from '@/modules/plans/components/LimitNotice';
import type { LimitErrorInfo } from '@/modules/plans/limit-error';

export type GuideSectionMissingKey =
  | 'product'
  | 'manual'
  | 'safetyCheck'
  | 'safetyConfirm';

export function GuideSectionAlerts({
  missing,
  limitError,
  error,
}: {
  missing: Array<{ key: GuideSectionMissingKey; href: string }>;
  limitError: LimitErrorInfo | null;
  error: string | null;
}) {
  const t = useTranslations('workspace');
  return (
    <>
      {missing.length > 0 ? (
        <Notice tone="warning" title={t('missingTitle')}>
          <ul className="flex flex-col gap-2">
            {missing.map((item) => (
              <li key={item.key}>
                <a
                  href={item.href}
                  data-testid={`guide-missing-${item.key}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-control px-1 text-sm font-medium text-primary underline-offset-2 hover:underline"
                >
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t(`missing.${item.key}`)}</span>
                </a>
              </li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {limitError ? (
        <div data-testid="guide-limit-error">
          <LimitNotice {...limitError} />
        </div>
      ) : null}

      {error ? (
        <div data-testid="guide-error">
          <Notice tone="danger" live>
            {error}
          </Notice>
        </div>
      ) : null}
    </>
  );
}
