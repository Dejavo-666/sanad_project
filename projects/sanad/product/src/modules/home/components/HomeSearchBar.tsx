'use client';

import { Camera, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SearchBox } from '@/modules/search/components/SearchBox';

export function HomeSearchBar() {
  const t = useTranslations('home');

  return (
    <div className="flex flex-col gap-4" data-testid="home-search-bar">
      <div className="rounded-card border border-line bg-card p-4">
        <SearchBox
          variant="home"
          testId="home-search-input"
          className="w-full"
        />
      </div>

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
