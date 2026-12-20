'use client';

import { Plus, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, IconButton, Input } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { PhotoUnderstanding } from '../types';

export type PhotoChipsProps = {
  locale: LocaleCode;
  understanding: PhotoUnderstanding;
  onChange: (
    updater: (current: PhotoUnderstanding) => PhotoUnderstanding,
  ) => void;
};

export function PhotoChips({
  locale,
  understanding,
  onChange,
}: PhotoChipsProps) {
  const t = useTranslations('search');
  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">
          {t('photo.codesLabel')}
        </span>
        <div className="flex flex-wrap gap-2">
          {understanding.codes.map((code, index) => (
            <span
              key={`code-${index}`}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-page ps-2"
            >
              <Input
                type="text"
                dir="ltr"
                value={code}
                data-testid={`photo-code-chip-${index}`}
                aria-label={t('photo.codeChipLabel', { index: index + 1 })}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange((current) => ({
                    ...current,
                    codes: current.codes.map((item, idx) =>
                      idx === index ? value : item,
                    ),
                  }));
                }}
                className="min-h-9 w-40 rounded-full border-transparent bg-transparent px-1 py-1 font-mono text-sm"
              />
              <IconButton
                type="button"
                variant="quiet"
                label={t('photo.removeCode', { value: code })}
                data-testid={`photo-remove-code-${index}`}
                onClick={() =>
                  onChange((current) => ({
                    ...current,
                    codes: current.codes.filter((_, idx) => idx !== index),
                  }))
                }
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </IconButton>
            </span>
          ))}
          <Button
            type="button"
            variant="quiet"
            size="md"
            data-testid="photo-add-code"
            onClick={() =>
              onChange((current) => ({
                ...current,
                codes: [...current.codes, ''],
              }))
            }
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>{t('photo.addCode')}</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">
          {t('photo.wordsLabel')}
        </span>
        <div className="flex flex-wrap gap-2">
          {(['en', 'ar'] as const).flatMap((language) =>
            understanding.words[language].map((word, index) => {
              const visibleIndex =
                language === 'en'
                  ? index
                  : understanding.words.en.length + index;
              return (
                <span
                  key={`${language}-${index}`}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-page ps-2"
                >
                  <Input
                    type="text"
                    dir="auto"
                    value={word}
                    data-testid={`photo-word-chip-${visibleIndex}`}
                    aria-label={t('photo.wordChipLabel', {
                      index: visibleIndex + 1,
                    })}
                    onChange={(event) => {
                      const value = event.target.value;
                      onChange((current) => ({
                        ...current,
                        words: {
                          ...current.words,
                          [language]: current.words[language].map((item, idx) =>
                            idx === index ? value : item,
                          ),
                        },
                      }));
                    }}
                    className="min-h-9 w-44 rounded-full border-transparent bg-transparent px-1 py-1 text-sm"
                  />
                  <IconButton
                    type="button"
                    variant="quiet"
                    label={t('photo.removeWord', { value: word })}
                    data-testid={`photo-remove-word-${visibleIndex}`}
                    onClick={() =>
                      onChange((current) => ({
                        ...current,
                        words: {
                          ...current.words,
                          [language]: current.words[language].filter(
                            (_, idx) => idx !== index,
                          ),
                        },
                      }))
                    }
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </IconButton>
                </span>
              );
            }),
          )}
          <Button
            type="button"
            variant="quiet"
            size="md"
            data-testid="photo-add-word"
            onClick={() =>
              onChange((current) => ({
                ...current,
                words: {
                  ...current.words,
                  [locale]: [...current.words[locale], ''],
                },
              }))
            }
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>{t('photo.addWord')}</span>
          </Button>
        </div>
      </div>
    </>
  );
}
