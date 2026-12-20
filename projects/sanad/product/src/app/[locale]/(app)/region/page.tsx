import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  Notice,
  PageHeader,
  Section,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { formatMoney } from '@/lib/units';
import { RegionElectricitySection } from '@/modules/regions/components/RegionElectricitySection';
import { RegionNotesSections } from '@/modules/regions/components/RegionNotesSections';
import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
import {
  RegionStatementMeta,
  certaintyTone,
  localizedPackText,
} from '@/modules/regions/components/RegionStatementMeta';
import { SuppliersPanel } from '@/modules/regions/components/SuppliersPanel';
import { PriceNotesPanel } from '@/modules/regions/components/PriceNotesPanel';
import {
  getLatestSupplierSearch,
  getRegionPack,
  listPriceNotes,
  listSuppliers,
} from '@/modules/regions/service';
import type {
  PriceNoteView,
  RegionSource,
  SupplierSearchView,
  SupplierView,
} from '@/modules/regions/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type RegionPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function RegionPage({ params }: RegionPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const t = await getTranslations('regions');
  const profileCountry =
    user.profile?.country?.trim().toUpperCase() || null;
  const pack = getRegionPack(profileCountry);

  let suppliers: SupplierView[] = [];
  let priceNotes: PriceNoteView[] = [];
  let initialSearch: SupplierSearchView | null = null;
  if (profileCountry) {
    const [supplierRows, priceRows, searchRow] = await Promise.all([
      listSuppliers(user.id, { country: profileCountry }),
      listPriceNotes(user.id, { country: profileCountry }),
      getLatestSupplierSearch(user.id, { country: profileCountry }),
    ]);
    suppliers = supplierRows;
    priceNotes = priceRows;
    initialSearch = searchRow;
  }

  const countryName = pack.name[pageLocale] || pack.name.en;
  const currencyName =
    pack.currencyInfo.name[pageLocale] || pack.currencyInfo.name.en;
  const exampleAmount = formatMoney(12500, pack.currency, pageLocale);
  const reportCountry = pack.code;
  const emergency = pack.emergency;
  const emergencySource: RegionSource | null = emergency.source
    ? { title: emergency.source.name, url: emergency.source.url }
    : null;

  return (
    <div
      className="mx-auto flex w-full max-w-4xl flex-col gap-6"
      data-testid="region-page"
    >
      <PageHeader
        eyebrow={t('page.eyebrow')}
        title={t('page.title')}
        description={t('page.description')}
        backHref="/profile"
        backLabel={t('page.backToProfile')}
      />

      {!pack.known ? (
        <div data-testid="region-no-profile">
          <Notice tone="info" title={t('page.notCheckedTitle')}>
            <span dir="auto">
              {t('page.notChecked', { country: countryName })}
            </span>
          </Notice>
        </div>
      ) : null}

      <Card padding="md">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t('page.countryLabel')}
            </dt>
            <dd className="mt-1 font-medium text-ink" dir="auto">
              {countryName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t('page.currencyLabel')}
            </dt>
            <dd className="mt-1 font-medium text-ink">
              <Tech>{`${pack.currency} — ${currencyName}`}</Tech>
              <span className="mt-1 block text-xs text-muted">
                <Tech>
                  {t('page.currencyExample', {
                    amount: exampleAmount,
                    currency: pack.currency,
                  })}
                </Tech>
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t('page.unitsLabel')}
            </dt>
            <dd className="mt-1 font-medium text-ink">
              {pack.units === 'imperial'
                ? t('page.unitsImperial')
                : t('page.unitsMetric')}
            </dd>
          </div>
        </dl>
      </Card>

      <RegionElectricitySection
        electricity={pack.electricity}
        locale={pageLocale}
        reportCountry={reportCountry}
      />

      <Section title={t('sections.emergency')}>
        <Card padding="md">
          <div className="flex flex-col gap-3 text-sm text-ink">
            {emergency.known && emergency.emergency ? (
              <>
                <p className="text-lg font-semibold" dir="auto">
                  {t('sections.emergencyKnown', {
                    number: emergency.emergency,
                  })}
                </p>
                {emergency.alternative ? (
                  <p className="text-sm text-muted">
                    {t('sections.emergencyAlternative', {
                      alternative: emergency.alternative,
                    })}
                  </p>
                ) : null}
                <RegionStatementMeta
                  certainty="official"
                  source={emergencySource}
                  checkedOn={emergency.checkedAt ?? ''}
                />
              </>
            ) : (
              <>
                <p className="font-medium" dir="auto">
                  {localizedPackText(
                    emergency.generalText.en,
                    emergency.generalText.ar,
                    pageLocale,
                  )}
                </p>
                <RegionStatementMeta
                  certainty="general"
                  source={null}
                  checkedOn={emergency.checkedAt ?? ''}
                />
              </>
            )}
            <RegionReportForm country={reportCountry} statementKey="emergency" />
          </div>
        </Card>
      </Section>

      <RegionNotesSections
        pack={pack}
        locale={pageLocale}
        reportCountry={reportCountry}
      />

      {pack.localTerms.length > 0 ? (
        <Section
          title={t('sections.localTerms')}
          description={t('sections.localNote')}
        >
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pack.localTerms.map((term) => (
              <li key={term.key}>
                <Card padding="sm" className="flex flex-col gap-2 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink" dir="auto">
                      {term.en}
                    </span>
                    <Badge tone={certaintyTone(term.certainty)}>
                      {t(`certainty.${term.certainty}`)}
                    </Badge>
                  </div>
                  <p className="text-muted" dir="auto">
                    <span className="font-medium text-ink">
                      {t('sections.termStandard')}:{' '}
                    </span>
                    {term.ar}
                  </p>
                  <p className="text-muted" dir="auto">
                    <span className="font-medium text-ink">
                      {t('sections.termLocal')}:{' '}
                    </span>
                    {term.local.join('، ')}
                  </p>
                  <RegionReportForm
                    country={reportCountry}
                    statementKey={`localTerm:${term.key}`}
                  />
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {pack.licensedWork.length > 0 ? (
        <Section title={t('sections.licensedWork')}>
          <div className="flex flex-col gap-3">
            {pack.licensedWork.map((entry, index) => (
              <Card key={`licensed-${index}`} padding="md">
                <div className="flex flex-col gap-2 text-sm text-ink">
                  <p className="font-semibold" dir="auto">
                    {localizedPackText(entry.work, entry.workAr, pageLocale)}
                  </p>
                  <p className="max-w-[68ch]" dir="auto">
                    {localizedPackText(entry.rule, entry.ruleAr, pageLocale)}
                  </p>
                  <RegionStatementMeta
                    certainty={entry.certainty}
                    source={entry.source}
                    checkedOn={entry.checkedOn}
                  />
                  <RegionReportForm
                    country={reportCountry}
                    statementKey={`licensedWork[${index}]`}
                  />
                </div>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {pack.authorities.length > 0 ? (
        <Section title={t('sections.authorities')}>
          <ul className="flex flex-col gap-3">
            {pack.authorities.map((authority, index) => (
              <li key={`authority-${index}`}>
                <Card padding="sm" className="flex flex-col gap-2 text-sm">
                  <p className="font-semibold text-ink" dir="auto">
                    {authority.name}
                  </p>
                  <p className="text-muted" dir="auto">
                    {localizedPackText(
                      authority.role,
                      authority.roleAr,
                      pageLocale,
                    )}
                  </p>
                  {authority.url ? (
                    <a
                      href={authority.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="break-all text-primary underline"
                    >
                      {authority.url}
                    </a>
                  ) : null}
                  <RegionStatementMeta
                    certainty={authority.certainty}
                    source={authority.source}
                    checkedOn={authority.checkedOn}
                  />
                  <RegionReportForm
                    country={reportCountry}
                    statementKey={`authority[${index}]`}
                  />
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        title={t('suppliers.sectionTitle')}
        description={t('suppliers.sectionDescription')}
      >
        <SuppliersPanel
          country={profileCountry}
          city={user.profile?.city ?? null}
          initialSuppliers={suppliers}
          initialSearch={initialSearch}
          locale={pageLocale}
        />
      </Section>

      <Section
        title={t('prices.sectionTitle')}
        description={t('prices.sectionDescription')}
      >
        <PriceNotesPanel
          country={profileCountry}
          initialPriceNotes={priceNotes}
          locale={pageLocale}
          defaultCurrency={pack.currency}
        />
      </Section>
    </div>
  );
}
