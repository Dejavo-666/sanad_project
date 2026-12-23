'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { postJson, type JsonResult } from '@/modules/plans/components/format';

const EXPLAINED = [
  'open_case',
  'lesson_in_editor',
  'lesson_draft_exists',
  'cannot_lower_risk',
  'module_required',
  'invalid_date',
  'slug_taken',
] as const;

/** One way to send a decision: busy state, the reason of a failure, a refresh. */
export function useStudioAction() {
  const t = useTranslations('studio');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const explain = (result: JsonResult<unknown>): string => {
    const known = EXPLAINED.find((key) => key === result.detail);
    if (known) return t(`errors.${known}`);
    if (result.status === 0) return t('errors.network');
    if (result.status === 409) return t('review.changedByOther');
    return result.message ?? t('errors.network');
  };

  const run = async <T,>(url: string, body?: unknown): Promise<JsonResult<T>> => {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson<T>(url, 'POST', body);
      if (result.ok) router.refresh();
      else setError(explain(result));
      return result;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, setError, run };
}
