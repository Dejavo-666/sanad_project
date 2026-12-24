'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { readJsonSafe } from '../http-client';
import type { ShareChoices, ShareSnapshot } from '../types';

export function useSharePreview(
  kind: 'project' | 'video' | 'tip' | 'progress',
  projectId: string,
  choices: ShareChoices,
): { preview: ShareSnapshot | null; error: string | null } {
  const locale = useLocale();
  const t = useTranslations('community');
  const [state, setState] = useState<{
    key: string;
    snapshot: ShareSnapshot | null;
    error: string | null;
  } | null>(null);
  const previewKey =
    kind === 'project' && projectId
      ? JSON.stringify([projectId, choices])
      : '';

  useEffect(() => {
    if (kind !== 'project' || !projectId) return;
    const controller = new AbortController();
    let active = true;
    fetch('/api/community/posts/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-locale': locale },
      body: JSON.stringify({ projectId, choices }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('preview_failed');
        return await readJsonSafe<ShareSnapshot>(response);
      })
      .then((snapshot) => {
        if (!active) return;
        setState({
          key: previewKey,
          snapshot,
          error: snapshot ? null : t('errors.generic'),
        });
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return;
        }
        console.error(
          'community.preview_failed',
          requestError instanceof Error ? requestError.name : 'UnknownError',
        );
        setState({
          key: previewKey,
          snapshot: null,
          error: t('errors.generic'),
        });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [kind, projectId, choices, locale, t, previewKey]);

  if (!state || state.key !== previewKey) {
    return { preview: null, error: null };
  }
  return { preview: state.snapshot, error: state.error };
}
