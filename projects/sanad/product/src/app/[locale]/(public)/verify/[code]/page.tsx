import { Badge, DocumentTitle } from '@/components/ui';
import { headers } from 'next/headers';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { formatSkillDate } from '@/modules/skills/format';
import { lookupPublicCertificate } from '@/modules/skills/service';
import {
  SKILLS_VERIFY_RATE_LIMIT,
  SKILLS_VERIFY_WINDOW_SECONDS,
} from '@/modules/skills/types';
import { addressRateLimit } from '@/server/rate-limit';

export const dynamic = 'force-dynamic';

type VerifyPageProps = {
  params: Promise<{ locale: string; code: string }>;
};

export default async function VerifyCertificatePage({
  params,
}: VerifyPageProps) {
  const { locale, code } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const limit = await addressRateLimit(
    'skills-verify',
    SKILLS_VERIFY_RATE_LIMIT,
    SKILLS_VERIFY_WINDOW_SECONDS,
    { headers: await headers() },
  );
  if (!limit.allowed) {
    notFound();
  }

  const [t, certificate] = await Promise.all([
    getTranslations('skills'),
    lookupPublicCertificate(code, pageLocale),
  ]);
  if (!certificate) {
    notFound();
  }

  return (
    <div
      className="flex w-full max-w-2xl flex-col gap-5 rounded-card border border-line bg-card p-6 text-start shadow-sm sm:p-8"
      data-testid="verify-certificate"
    >
      <DocumentTitle parts={[t('verify.title')]} />
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">{t('verify.eyebrow')}</p>
        <h1 className="text-2xl font-semibold text-ink">
          {t('verify.title')}
        </h1>
        <div>
          <Badge tone="success">{t('verify.validBadge')}</Badge>
        </div>
      </div>

      <dl className="flex flex-col gap-3 text-base">
        <div>
          <dt className="text-sm font-medium text-muted">
            {t('verify.holder')}
          </dt>
          <dd dir="auto" className="break-words font-medium text-ink">
            {certificate.holderName}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted">
            {t('verify.titleLabel')}
          </dt>
          <dd dir="auto" className="break-words font-medium text-ink">
            {certificate.title}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted">
            {t('verify.kind')}
          </dt>
          <dd className="font-medium text-ink">
            {t(`kinds.${certificate.kindKey}`)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted">
            {t('verify.date')}
          </dt>
          <dd className="font-medium text-ink">
            {formatSkillDate(certificate.date, pageLocale)}
          </dd>
        </div>
        {certificate.kindKey === 'practical' ? (
          <div data-testid="verify-review-row">
            <dt className="text-sm font-medium text-muted">
              {t('certificate.reviewLabel')}
            </dt>
            <dd className="font-medium text-ink">
              {t('reviewedBy', { count: certificate.reviewerCount })}
            </dd>
          </div>
        ) : null}
      </dl>

      <p
        dir="auto"
        data-testid="verify-statement"
        className="border-t border-line pt-4 text-sm font-semibold leading-relaxed text-ink"
      >
        {certificate.statement}
      </p>
    </div>
  );
}
