'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Notice, Switch } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';

export type CertificateVisibilityToggleProps = {
  achievementId: string;
  initialPublic: boolean;
};

export function CertificateVisibilityToggle({
  achievementId,
  initialPublic,
}: CertificateVisibilityToggleProps) {
  const t = useTranslations('skills.certificate');
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async (next: boolean) => {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch('/api/achievements', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: achievementId, public: next }),
      });
      if (!response.ok) {
        setError(t('toggleError'));
        setSaving(false);
        return;
      }
      setIsPublic(next);
      setSaving(false);
      router.refresh();
    } catch {
      setError(t('toggleError'));
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 print:hidden">
      <Switch
        label={t('publicSwitch')}
        description={t('publicSwitchDescription')}
        checked={isPublic}
        disabled={saving}
        onCheckedChange={(next) => {
          void toggle(next);
        }}
      />
      {!isPublic ? (
        <Notice tone="warning">{t('hiddenNotice')}</Notice>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
