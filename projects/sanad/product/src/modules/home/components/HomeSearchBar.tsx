'use client';

import { useState, type FormEvent } from 'react';
import { Camera, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Field,
  Textarea,
} from '@/components/ui';
import { Link, useRouter } from '@/i18n/navigation';

export function HomeSearchBar() {
  const t = useTranslations('home');
  const router = useRouter();
  const [text, setText] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    router.push(
      trimmed.length > 0
        ? `/projects/new?text=${encodeURIComponent(trimmed)}`
        : '/projects/new',
    );
  };

  return (
    <div className="flex flex-col gap-4" data-testid="home-search-bar">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
      >
        <Field label={t('searchLabel')}>
          <Textarea
            name="home-question"
            rows={2}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('searchPlaceholder')}
            maxLength={5000}
          />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg">
            <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>{t('searchButton')}</span>
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          href="/projects/new?photo=1"
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control border border-transparent bg-action px-5 text-base font-medium text-on-solid transition-colors duration-150 select-none hover:bg-action-hover"
          data-testid="home-upload-photo"
        >
          <Camera aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{t('uploadPhoto')}</span>
        </Link>

        <Link
          href="/projects/new"
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control border border-transparent bg-primary px-5 text-base font-medium text-on-solid transition-colors duration-150 select-none hover:bg-primary-hover"
          data-testid="home-start-project"
        >
          <Wrench aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{t('startProject')}</span>
        </Link>
      </div>
    </div>
  );
}
