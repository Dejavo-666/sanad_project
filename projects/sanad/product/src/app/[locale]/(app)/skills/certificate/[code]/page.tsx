import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  LinkButton,
  PageHeader,
  Tech,
} from '@/components/ui';
import { getBrandName } from '@/config/brand';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { CertificateVisibilityToggle } from '@/modules/skills/components/CertificateVisibilityToggle';
import { SkillsPrintButton } from '@/modules/skills/components/PrintButton';
import { formatSkillDate } from '@/modules/skills/format';
import { getOwnedCertificateByCode } from '@/modules/skills/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type CertificatePageProps = {
  params: Promise<{ locale: string; code: string }>;
};

export default async function CertificatePage({
  params,
}: CertificatePageProps) {
  const { locale, code } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const [t, certificate] = await Promise.all([
    getTranslations('skills'),
    getOwnedCertificateByCode(user.id, code, pageLocale),
  ]);
  if (!certificate || certificate.revokedAt !== null) {
    notFound();
  }
  const brand = getBrandName(pageLocale);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="print:hidden">
        <PageHeader
          eyebrow={t('certificate.eyebrow')}
          title={certificate.title}
          backHref="/skills"
          backLabel={t('certificate.backToSkills')}
          action={
            <SkillsPrintButton
              label={t('certificate.printButton')}
              testId="certificate-print-button"
            />
          }
        />
      </div>

      <Card
        padding="lg"
        data-testid="certificate"
        data-print-document="true"
        className="flex flex-col gap-6 border-2 border-primary/30 bg-card print:border-0 print:p-0 print:text-[12pt]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="text-lg font-semibold text-primary">{brand}</p>
            <p className="text-sm text-muted">{t('certificate.eyebrow')}</p>
          </div>
          <Badge tone="success">{t(`kinds.${certificate.kindKey}`)}</Badge>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted">
            {t('certificate.whatWasDone')}
          </p>
          <h2
            dir="auto"
            className="text-2xl font-semibold leading-snug text-ink print:text-[20pt]"
          >
            {certificate.title}
          </h2>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-sm font-medium text-muted">
              {t('certificate.holder')}
            </dt>
            <dd dir="auto" className="break-words text-base font-medium text-ink">
              {certificate.holderName}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm font-medium text-muted">
              {t('certificate.date')}
            </dt>
            <dd className="text-base font-medium text-ink">
              {formatSkillDate(certificate.date, pageLocale)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm font-medium text-muted">
              {t('certificate.code')}
            </dt>
            <dd className="text-base font-medium text-ink">
              <Tech mono>{certificate.codeFormatted}</Tech>
            </dd>
          </div>
          {certificate.kindKey === 'practical' ? (
            <div className="min-w-0" data-testid="certificate-review-row">
              <dt className="text-sm font-medium text-muted">
                {t('certificate.reviewLabel')}
              </dt>
              <dd className="text-base font-medium text-ink">
                {t('reviewedBy', { count: certificate.reviewerCount })}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="border-t border-line pt-4">
          <p
            dir="auto"
            data-testid="certificate-statement"
            className="text-sm font-semibold leading-relaxed text-ink print:text-[11pt]"
          >
            {certificate.statement}
          </p>
        </div>
      </Card>

      <div className="flex flex-col gap-3 print:hidden">
        <CertificateVisibilityToggle
          achievementId={certificate.id}
          initialPublic={certificate.public}
        />
        <div>
          <LinkButton href="/skills" variant="secondary" size="md">
            <span>{t('certificate.backToSkills')}</span>
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
