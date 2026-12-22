'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { postJson } from '@/modules/plans/components/format';

export function VersionRestoreButton({
  kind,
  id,
  version,
}: {
  kind: 'piece' | 'fix';
  id: string;
  version: number;
}) {
  const t = useTranslations('studio');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const restore = async () => {
    setBusy(true);
    setError(null);
    try {
      const url =
        kind === 'piece'
          ? `/api/admin/content/${id}`
          : `/api/admin/content/fixes/${id}`;
      const result = await postJson(url, 'POST', { action: 'restore', version });
      if (!result.ok) {
        setError(t('review.changedByOther'));
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <Button type="button" variant="secondary" size="sm" loading={busy} onClick={() => void restore()}>
        {t('versions.restore')}
      </Button>
    </div>
  );
}
