'use client';

import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useStudioAction } from './useStudioAction';

export function VersionRestoreButton({
  kind,
  id,
  version,
  currentVersion,
}: {
  kind: 'piece' | 'fix';
  id: string;
  version: number;
  /** The version the page shows as the newest one. */
  currentVersion: number;
}) {
  const t = useTranslations('studio');
  const { busy, error, run } = useStudioAction();
  const restore = () => {
    if (!window.confirm(t('versions.restoreConfirm'))) return;
    void run(
      kind === 'piece' ? `/api/admin/content/${id}` : `/api/admin/content/fixes/${id}`,
      kind === 'piece'
        ? { action: 'restore', restoreVersion: version, version: currentVersion }
        : { action: 'restore', version, expectedVersion: currentVersion },
    );
  };
  return (
    <div className="flex flex-col gap-1">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <Button type="button" variant="secondary" size="md" loading={busy} onClick={restore}>
        {t('versions.restore')}
      </Button>
    </div>
  );
}
