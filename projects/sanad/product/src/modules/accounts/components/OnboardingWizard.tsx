'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Checkbox,
  Field,
  Input,
  Notice,
  PageHeader,
  Progress,
  RadioCards,
  Select,
} from '@/components/ui';
import type {
  ExperienceLevel,
  LocaleCode,
  UnitsSystem,
} from '@/db/schema';
import {
  CURRENCIES,
  getCountryByCode,
  type AccountProfileView,
  type CategoryInterestOption,
  type CountryOption,
} from '../types';
import { CountryPicker } from './CountryPicker';

export type OnboardingWizardProps = {
  initialProfile: AccountProfileView;
  categories: readonly CategoryInterestOption[];
};

const TOTAL_STEPS = 3;

export function OnboardingWizard({
  initialProfile,
  categories,
}: OnboardingWizardProps) {
  const uiLocale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('accounts.onboarding');
  const tAuth = useTranslations('accounts.auth');

  const initialCountry = getCountryByCode(initialProfile.country ?? 'JO');

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [country, setCountry] = useState<string>(initialCountry?.code ?? 'JO');
  const [city, setCity] = useState<string>(initialProfile.city ?? '');
  const [selectedLocale, setSelectedLocale] = useState<LocaleCode>(
    initialProfile.locale ?? uiLocale,
  );
  const [units, setUnits] = useState<UnitsSystem>(
    initialProfile.country
      ? initialProfile.units
      : (initialCountry?.defaultUnits ?? 'metric'),
  );
  const [currency, setCurrency] = useState<string>(
    initialProfile.country
      ? initialProfile.currency
      : (initialCountry?.defaultCurrency ?? 'JOD'),
  );
  const [experience, setExperience] = useState<ExperienceLevel>(
    initialProfile.experience ?? 'beginner',
  );
  const [interests, setInterests] = useState<string[]>(
    initialProfile.interests ?? [],
  );

  const [countryError, setCountryError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const currencyOptions = useMemo(
    () =>
      CURRENCIES.map((item) => ({
        value: item.code,
        label: `${item.code} (${item.symbol}) — ${item.name[uiLocale]}`,
      })),
    [uiLocale],
  );

  const handleCountrySelect = (picked: CountryOption) => {
    setCountry(picked.code);
    setCurrency(picked.defaultCurrency);
    setUnits(picked.defaultUnits);
    if (countryError) {
      setCountryError(null);
    }
  };

  const toggleInterest = (slug: string) => {
    setInterests((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
  };

  const handleNext = () => {
    setSubmitError(null);
    if (step === 1) {
      if (!country) {
        setCountryError(t('countryRequired'));
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    }
  };

  const handleFinish = async () => {
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': uiLocale,
        },
        body: JSON.stringify({
          country,
          city: city.trim() || null,
          locale: selectedLocale,
          units,
          currency,
          experience,
          interests,
          completeOnboarding: true,
        }),
      });

      if (!response.ok) {
        let message = tAuth('unexpectedError');
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) {
            message = payload.error.message;
          }
        } catch {
          // Use fallback message.
        }
        setSubmitError(message);
        setSubmitting(false);
        return;
      }

      window.location.assign(`/${selectedLocale}/home`);
    } catch {
      setSubmitError(tAuth('unexpectedError'));
      setSubmitting(false);
    }
  };

  const progressValue = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('subtitle')}
      />

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">
          {t('stepCounter', { step, total: TOTAL_STEPS })}
        </p>
        <Progress
          value={progressValue}
          label={t('progressLabel')}
          size="sm"
        />
      </div>

      {submitError ? (
        <Notice tone="danger" live>
          {submitError}
        </Notice>
      ) : null}

      <Card padding="lg">
        {step === 1 ? (
          <>
            <CardHeader>
              <h2 className="text-xl font-semibold text-ink">
                {t('step1Title')}
              </h2>
              <p className="text-sm text-muted">{t('step1Description')}</p>
            </CardHeader>

            <CardContent className="mt-5 flex flex-col gap-5">
              <CountryPicker
                value={country}
                onChange={handleCountrySelect}
                error={countryError ?? undefined}
              />

              <Field label={t('cityLabel')}>
                <Input
                  type="text"
                  name="city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder={t('cityPlaceholder')}
                  maxLength={100}
                />
              </Field>
            </CardContent>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <CardHeader>
              <h2 className="text-xl font-semibold text-ink">
                {t('step2Title')}
              </h2>
              <p className="text-sm text-muted">{t('step2Description')}</p>
            </CardHeader>

            <CardContent className="mt-5 flex flex-col gap-6">
              <RadioCards
                name="onboarding-locale"
                legend={t('localeLabel')}
                columns={2}
                value={selectedLocale}
                onValueChange={(value) =>
                  setSelectedLocale(value === 'ar' ? 'ar' : 'en')
                }
                options={[
                  {
                    value: 'en',
                    label: t('localeEn'),
                    description: t('localeEnDesc'),
                  },
                  {
                    value: 'ar',
                    label: t('localeAr'),
                    description: t('localeArDesc'),
                  },
                ]}
              />

              <RadioCards
                name="onboarding-units"
                legend={t('unitsLabel')}
                columns={2}
                value={units}
                onValueChange={(value) =>
                  setUnits(value === 'imperial' ? 'imperial' : 'metric')
                }
                options={[
                  {
                    value: 'metric',
                    label: t('unitsMetric'),
                    description: t('unitsMetricDesc'),
                  },
                  {
                    value: 'imperial',
                    label: t('unitsImperial'),
                    description: t('unitsImperialDesc'),
                  },
                ]}
              />

              <Field
                label={t('currencyLabel')}
                hint={t('currencyHint')}
              >
                <Select
                  name="currency"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value)}
                  options={currencyOptions}
                />
              </Field>
            </CardContent>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <CardHeader>
              <h2 className="text-xl font-semibold text-ink">
                {t('step3Title')}
              </h2>
              <p className="text-sm text-muted">{t('step3Description')}</p>
            </CardHeader>

            <CardContent className="mt-5 flex flex-col gap-6">
              <RadioCards
                name="onboarding-experience"
                legend={t('experienceLabel')}
                columns={1}
                value={experience}
                onValueChange={(value) => {
                  if (
                    value === 'beginner' ||
                    value === 'intermediate' ||
                    value === 'advanced'
                  ) {
                    setExperience(value);
                  }
                }}
                options={[
                  {
                    value: 'beginner',
                    label: t('experienceBeginner'),
                    description: t('experienceBeginnerDesc'),
                  },
                  {
                    value: 'intermediate',
                    label: t('experienceIntermediate'),
                    description: t('experienceIntermediateDesc'),
                  },
                  {
                    value: 'advanced',
                    label: t('experienceAdvanced'),
                    description: t('experienceAdvancedDesc'),
                  },
                ]}
              />

              <fieldset className="flex flex-col gap-2 border-0 p-0 text-start">
                <legend className="text-sm font-medium text-ink">
                  {t('interestsLabel')}
                </legend>
                <p className="text-sm text-muted">{t('interestsHint')}</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {categories.map((category) => (
                    <div
                      key={category.slug}
                      className="rounded-control border border-line bg-page px-3 py-1"
                    >
                      <Checkbox
                        label={category.name[uiLocale]}
                        checked={interests.includes(category.slug)}
                        onChange={() => toggleInterest(category.slug)}
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
            </CardContent>
          </>
        ) : null}

        <CardFooter className="justify-between">
          <div>
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={handleBack}
                disabled={submitting}
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="h-4 w-4 rtl:-scale-x-100"
                />
                <span>{t('back')}</span>
              </Button>
            ) : null}
          </div>

          <div>
            {step < TOTAL_STEPS ? (
              <Button type="button" variant="action" onClick={handleNext}>
                <span>{t('next')}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 rtl:-scale-x-100"
                />
              </Button>
            ) : (
              <Button
                type="button"
                variant="action"
                loading={submitting}
                onClick={() => void handleFinish()}
              >
                {t('finish')}
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
