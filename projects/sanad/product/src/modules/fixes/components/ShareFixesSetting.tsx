'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Card,
  Notice,
  Switch,
} from '@/components/ui';

export type ShareFixesSettingProps = {
  initialShareFixes?: boolean;
  shareFixes?: boolean;
};

export function ShareFixesSetting({
  initialShareFixes,
  shareFixes,
}: ShareFixesSettingProps) {
  const t = useTranslations('fixes.share');
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  const [enabled, setEnabled] = useState<boolean>(
    shareFixes ?? initialShareFixes ?? true,
  );
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = async (next: boolean) => {
    if (saving) {
      return;
    }
    setMessage(null);
    setError(null);
    setEnabled(next);
    setSaving(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ shareFixes: next }),
      });
      if (!response.ok) {
        setEnabled(!next);
        setError(t('saveError'));
        setSaving(false);
        return;
      }
      const payload = (await response.json().catch(() => ({}))) as {
        profile?: { shareFixes?: boolean };
      };
      if (typeof payload.profile?.shareFixes === 'boolean') {
        setEnabled(payload.profile.shareFixes);
      }
      setMessage(t('saved'));
      setSaving(false);
    } catch {
      setEnabled(!next);
      setError(t('saveError'));
      setSaving(false);
    }
  };

  const removeMine = async () => {
    if (removing) {
      return;
    }
    setMessage(null);
    setError(null);
    setRemoving(true);
    try {
      const response = await fetch('/api/fixes/settings', {
        method: 'DELETE',
        headers: {
          'x-locale': locale,
        },
      });
      if (!response.ok) {
        setError(t('removeError'));
        setRemoving(false);
        return;
      }
      setMessage(t('removed'));
      setRemoving(false);
    } catch {
      setError(t('removeError'));
      setRemoving(false);
    }
  };

  return (
    <Card padding="lg" data-testid="share-fixes-setting">
      <div className="flex flex-col gap-4">
        {message ? (
          <Notice tone="success" live>
            {message}
          </Notice>
        ) : null}
        {error ? (
          <Notice tone="danger" live>
            {error}
          </Notice>
        ) : null}
        <div data-testid="share-fixes-toggle">
          <Switch
            label={t('toggleLabel')}
            description={t('toggleHelp')}
            checked={enabled}
            disabled={saving}
            onCheckedChange={(next) => void toggle(next)}
          />
        </div>
        <div>
          <Button
            type="button"
            variant="danger"
            loading={removing}
            disabled={saving || removing}
            onClick={() => void removeMine()}
            data-testid="remove-my-fixes-button"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            <span>{t('removeButton')}</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
