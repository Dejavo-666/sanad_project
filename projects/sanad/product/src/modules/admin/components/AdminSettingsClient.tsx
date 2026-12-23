'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Button, Card, Checkbox, Notice, RadioCards } from '@/components/ui';
import { ARABIC_FONTS, type ArabicFontId } from '@/modules/preferences/fonts';
import { postJson } from '@/modules/plans/components/format';

export function AdminSettingsClient({
  initialFont,
  initialAutoPublish,
}: {
  initialFont: ArabicFontId;
  initialAutoPublish: boolean;
}) {
  const t = useTranslations('admin');
  const tPref = useTranslations('preferences');
  const router = useRouter();
  const [font, setFont] = useState<ArabicFontId>(initialFont);
  const [autoPublish, setAutoPublish] = useState(initialAutoPublish);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      const result = await postJson<{ defaultArabicFont?: ArabicFontId; autoPublishLow?: boolean }>(
        '/api/admin/settings',
        'POST',
        { defaultArabicFont: font, autoPublishLow: autoPublish },
      );
      if (!result.ok) {
        setError(result.message ?? t('settings.error'));
        return;
      }
      if (result.data?.defaultArabicFont) setFont(result.data.defaultArabicFont);
      if (typeof result.data?.autoPublishLow === 'boolean') {
        setAutoPublish(result.data.autoPublishLow);
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError(t('settings.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" data-testid="admin-settings-page">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {saved ? <Notice tone="success" live>{t('settings.saved')}</Notice> : null}
      <Card padding="lg" className="flex flex-col gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">{t('settings.font')}</h2>
          <p className="text-sm text-muted">{t('settings.fontHelp')}</p>
        </div>
        <RadioCards
          name="default-arabic-font"
          legend={t('settings.font')}
          columns={2}
          value={font}
          onValueChange={(value) => {
            const match = ARABIC_FONTS.find((item) => item.id === value);
            if (match) setFont(match.id);
          }}
          options={ARABIC_FONTS.map((item) => ({
            value: item.id,
            label: `${item.label}`,
          }))}
        />
        <p
          lang="ar"
          dir="rtl"
          className="rounded-control border border-line bg-page p-3 text-base"
          style={{ fontFamily: `"${ARABIC_FONTS.find((item) => item.id === font)?.cssFamily ?? 'Cairo'}", sans-serif` }}
        >
          {tPref('preview')}
        </p>
      </Card>
      <Card padding="lg" className="flex flex-col gap-2">
        <Checkbox
          checked={autoPublish}
          onChange={(event) => setAutoPublish(event.target.checked)}
          label={t('settings.autoPublish')}
          description={t('settings.autoPublishHelp')}
          data-testid="auto-publish-toggle"
        />
      </Card>
      <div>
        <Button type="submit" variant="primary" loading={busy}>
          {t('users.save')}
        </Button>
      </div>
    </form>
  );
}
