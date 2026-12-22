import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Notice, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { FixView } from '@/modules/fixes/components/FixView';
import { getHeldFixSummary } from '@/modules/fixes/held';
import { getFix } from '@/modules/fixes/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type FixPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function FixPage({ params }: FixPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  await requirePageUser({ locale: pageLocale });
  const [t, tModeration] = await Promise.all([
    getTranslations('fixes.page'),
    getTranslations('moderation'),
  ]);
  const fix = await getFix(id);
  if (!fix) {
    const raw = await getHeldFixSummary(id);
    if (raw) {
      return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <PageHeader
            eyebrow={t('eyebrow')}
            title={raw.faultKey}
            description={raw.productType}
            backHref="/home"
            backLabel={t('back')}
          />
          <Notice tone="info" data-testid="held-fix-notice">
            {tModeration('heldNotice.fix')}
          </Notice>
        </div>
      );
    }
    notFound();
  }
  const needLabel = t('needValue');
  const displayText = (value: string): string =>
    value.replace(
      /\{\{\s*(?:need\s*:\s*[^{}]+?|check)\s*\}\}/gi,
      needLabel,
    );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={displayText(fix.faultKey)}
        description={displayText(fix.productType)}
        backHref="/home"
        backLabel={t('back')}
      />
      <FixView fix={fix} />
    </div>
  );
}
