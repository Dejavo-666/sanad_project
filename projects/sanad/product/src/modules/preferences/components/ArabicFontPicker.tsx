'use client';

import {
  useState,
  useSyncExternalStore,
  type ChangeEvent,
} from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Badge, Card, Notice } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  ARABIC_FONTS,
  DEFAULT_ARABIC_FONT,
  parseArabicFont,
  type ArabicFontId,
} from '../fonts';

function subscribeToArabicFont(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-ar-font'],
  });
  return () => observer.disconnect();
}

function getArabicFontSnapshot(): ArabicFontId {
  return parseArabicFont(
    document.documentElement.getAttribute('data-ar-font'),
  );
}

function getArabicFontServerSnapshot(): ArabicFontId {
  return DEFAULT_ARABIC_FONT;
}

export function ArabicFontPicker() {
  const t = useTranslations('preferences');
  const router = useRouter();
  const documentFont = useSyncExternalStore(
    subscribeToArabicFont,
    getArabicFontSnapshot,
    getArabicFontServerSnapshot,
  );
  const [pendingSelection, setPendingSelection] =
    useState<ArabicFontId | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = pendingSelection ?? documentFont;
  const selectedFont =
    ARABIC_FONTS.find((font) => font.id === selected) ?? ARABIC_FONTS[0];

  const handleSelect = async (nextFont: ArabicFontId) => {
    if (saving || nextFont === selected) {
      return;
    }

    const previous = selected;
    setError(null);
    setSaving(true);
    setPendingSelection(nextFont);

    try {
      const response = await fetch('/api/preferences/arabic-font', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ font: nextFont }),
      });

      if (!response.ok) {
        throw new Error('Could not save font preference');
      }

      document.documentElement.setAttribute('data-ar-font', nextFont);
      router.refresh();
    } catch {
      setPendingSelection(previous);
      setError(t('saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    void handleSelect(parseArabicFont(event.target.value));
  };

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      <fieldset
        className="min-w-0 border-0 p-0 text-start"
        aria-busy={saving}
      >
        <legend className="sr-only">{t('title')}</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ARABIC_FONTS.map((font) => {
            const isChecked = selected === font.id;
            const inputId = `arabic-font-${font.id}`;

            return (
              <label
                key={font.id}
                htmlFor={inputId}
                className={cn(
                  'relative flex min-h-11 items-start gap-3 rounded-card border p-4 transition-colors duration-150',
                  'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
                  saving ? 'cursor-wait' : 'cursor-pointer',
                  isChecked
                    ? 'border-primary bg-primary-soft'
                    : 'border-line bg-card hover:border-primary/60',
                )}
              >
                <input
                  id={inputId}
                  type="radio"
                  name="arabic-font"
                  value={font.id}
                  checked={isChecked}
                  disabled={saving}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border bg-card transition-colors duration-150',
                    isChecked ? 'border-primary' : 'border-line',
                  )}
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 rounded-full bg-primary transition-transform duration-150',
                      isChecked ? 'scale-100' : 'scale-0',
                    )}
                  />
                </span>

                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  <span
                    className="min-w-0 break-words text-base font-medium leading-snug text-ink"
                    style={{ fontFamily: `"${font.cssFamily}", sans-serif` }}
                  >
                    {font.label}
                  </span>
                  {font.id === DEFAULT_ARABIC_FONT ? (
                    <Badge tone="primary">{t('defaultMark')}</Badge>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2 text-start">
        <p
          data-testid="arabic-font-preview"
          lang="ar"
          dir="rtl"
          style={
            pendingSelection
              ? {
                  fontFamily: `"IBM Plex Sans", "${selectedFont.cssFamily}", ui-sans-serif, system-ui, sans-serif`,
                }
              : undefined
          }
          className="break-words rounded-control border border-line bg-page p-4 text-base leading-[1.8] text-ink"
        >
          {t('preview')}
        </p>
      </div>
    </Card>
  );
}
