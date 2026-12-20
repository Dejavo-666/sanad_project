import { TriangleAlert } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { cn } from '@/lib/cn';
import { getEnv } from '@/lib/env';

export type TestModeBannerProps = {
  forceShow?: boolean;
  className?: string;
};

export async function TestModeBanner({
  forceShow = false,
  className,
}: TestModeBannerProps) {
  const isScripted = getEnv().AI_PROVIDER === 'scripted';
  if (!forceShow && !isScripted) {
    return null;
  }

  const t = await getTranslations('nav');

  return (
    <div
      role="status"
      className={cn(
        'w-full border-b border-warning/30 bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-warning print:hidden',
        className,
      )}
    >
      <div className="mx-auto flex max-w-[1120px] items-center justify-center gap-2">
        <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span>{t('testModeBanner')}</span>
      </div>
    </div>
  );
}
