'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Download, LogOut, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  Checkbox,
  Dialog,
  Field,
  getButtonClasses,
  Input,
  Notice,
  PageHeader,
  RadioCards,
  Section,
  Select,
  Tech,
  useToast,
} from '@/components/ui';
import type {
  ExperienceLevel,
  LocaleCode,
  UnitsSystem,
} from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { authClient } from '@/lib/auth-client';
import { ShareFixesSetting } from '@/modules/fixes/components/ShareFixesSetting';
import { ArabicFontPicker } from '@/modules/preferences/components/ArabicFontPicker';
import {
  CURRENCIES,
  DELETE_CONFIRMATION_WORDS,
  isValidDeleteConfirmation,
  type AccountProfileView,
  type CategoryInterestOption,
  type CountryOption,
} from '../types';
import { CountryPicker } from './CountryPicker';

export type ProfileViewProps = {
  initialProfile: AccountProfileView;
  categories: readonly CategoryInterestOption[];
};

export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
  const uiLocale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('accounts.profile');
  const tOnb = useTranslations('accounts.onboarding');
  const tAuth = useTranslations('accounts.auth');
  const tErrors = useTranslations('errors');
  const tUi = useTranslations('ui');
  const tPreferences = useTranslations('preferences');
  const tFixes = useTranslations('fixes');
  const tRegions = useTranslations('regions');
  const tPlans = useTranslations('plans');
  const tAdmin = useTranslations('admin');
  const { toast } = useToast();

  // Profile form state
  const [name, setName] = useState(initialProfile.name);
  const [country, setCountry] = useState(initialProfile.country ?? 'JO');
  const [city, setCity] = useState(initialProfile.city ?? '');
  const [selectedLocale, setSelectedLocale] = useState<LocaleCode>(
    initialProfile.locale,
  );
  const [units, setUnits] = useState<UnitsSystem>(initialProfile.units);
  const [currency, setCurrency] = useState(initialProfile.currency);
  const [experience, setExperience] = useState<ExperienceLevel>(
    initialProfile.experience,
  );
  const [interests, setInterests] = useState<string[]>(initialProfile.interests);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // Sign-out state
  const [signingOut, setSigningOut] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);

  // Delete account dialog state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteWord, setDeleteWord] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const expectedDeleteWord = DELETE_CONFIRMATION_WORDS[uiLocale];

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
  };

  const toggleInterest = (slug: string) => {
    setInterests((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
  };

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);
    setSavingProfile(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': uiLocale,
        },
        body: JSON.stringify({
          name: name.trim(),
          country,
          city: city.trim() || null,
          locale: selectedLocale,
          units,
          currency,
          experience,
          interests,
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
        setProfileError(message);
        setSavingProfile(false);
        return;
      }

      if (selectedLocale !== uiLocale) {
        window.location.assign(`/${selectedLocale}/profile`);
        return;
      }

      toast({
        tone: 'success',
        title: t('savedToastTitle'),
        description: t('savedToastDescription'),
      });
      setSavingProfile(false);
    } catch {
      setProfileError(tAuth('unexpectedError'));
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 10) {
      setPasswordError(tAuth('passwordTooShort'));
      return;
    }
    if (newPassword.length > 128) {
      setPasswordError(tAuth('passwordTooLong'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('passwordMismatch'));
      return;
    }

    setSavingPassword(true);
    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        const errorCode = result.error.code;
        const status = result.error.status;
        if (errorCode === 'INVALID_PASSWORD') {
          setPasswordError(t('passwordWrongCurrent'));
        } else if (errorCode === 'PASSWORD_TOO_SHORT') {
          setPasswordError(tAuth('passwordTooShort'));
        } else if (errorCode === 'PASSWORD_TOO_LONG') {
          setPasswordError(tAuth('passwordTooLong'));
        } else if (status === 429) {
          setPasswordError(tErrors('rate_limited'));
        } else if (
          status === 401 ||
          errorCode === 'UNAUTHORIZED' ||
          errorCode === 'SESSION_EXPIRED'
        ) {
          setPasswordError(tErrors('unauthorized'));
        } else {
          setPasswordError(tAuth('unexpectedError'));
        }
        setSavingPassword(false);
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast({
        tone: 'success',
        title: t('passwordUpdatedTitle'),
        description: t('passwordUpdatedDescription'),
      });
      setSavingPassword(false);
    } catch {
      setPasswordError(tAuth('unexpectedError'));
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      window.location.assign(`/${uiLocale}/sign-in`);
    }
  };

  const handleSignOutEverywhere = async () => {
    setSigningOutAll(true);
    try {
      await authClient.revokeSessions();
      await authClient.signOut().catch(() => {});
    } finally {
      window.location.assign(`/${uiLocale}/sign-in`);
    }
  };

  const handleDeleteAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDeleteError(null);

    if (!isValidDeleteConfirmation(deleteWord)) {
      setDeleteError(t('deleteInvalidWord', { word: expectedDeleteWord }));
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch('/api/account', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': uiLocale,
        },
        body: JSON.stringify({
          password: deletePassword,
          confirmation: deleteWord.trim(),
        }),
      });

      if (!response.ok) {
        let message = tAuth('unexpectedError');
        try {
          const payload = (await response.json()) as {
            error?: {
              message?: string;
              details?: { reason?: string };
            };
          };
          if (payload.error?.details?.reason === 'invalid_password') {
            message = t('deleteWrongPassword');
          } else if (payload.error?.message) {
            message = payload.error.message;
          }
        } catch {
          // Use fallback message.
        }
        setDeleteError(message);
        setDeleting(false);
        return;
      }

      window.location.assign(`/${uiLocale}/sign-in`);
    } catch {
      setDeleteError(tAuth('unexpectedError'));
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      <Section
        id="profile-details"
        title={t('detailsTitle')}
        description={t('detailsDescription')}
      >
        <Card padding="lg">
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
            {profileError ? (
              <Notice tone="danger" live>
                {profileError}
              </Notice>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('nameLabel')} required>
                <Input
                  type="text"
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                />
              </Field>

              <div className="flex flex-col gap-1.5 text-start">
                <span className="text-sm font-medium text-ink">
                  {t('emailLabel')}
                </span>
                <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-page px-3.5 py-1.5 text-sm text-muted">
                  <Tech className="min-w-0 break-words">{initialProfile.email}</Tech>
                  <Badge tone="primary">
                    {t(`roles.${initialProfile.role}`)}
                  </Badge>
                </div>
              </div>
            </div>

            <CountryPicker value={country} onChange={handleCountrySelect} />

            <Field label={tOnb('cityLabel')}>
              <Input
                type="text"
                name="city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder={tOnb('cityPlaceholder')}
                maxLength={100}
              />
            </Field>

            <RadioCards
              name="profile-locale"
              legend={tOnb('localeLabel')}
              columns={2}
              value={selectedLocale}
              onValueChange={(value) =>
                setSelectedLocale(value === 'ar' ? 'ar' : 'en')
              }
              options={[
                {
                  value: 'en',
                  label: tOnb('localeEn'),
                  description: tOnb('localeEnDesc'),
                },
                {
                  value: 'ar',
                  label: tOnb('localeAr'),
                  description: tOnb('localeArDesc'),
                },
              ]}
            />

            <RadioCards
              name="profile-units"
              legend={tOnb('unitsLabel')}
              columns={2}
              value={units}
              onValueChange={(value) =>
                setUnits(value === 'imperial' ? 'imperial' : 'metric')
              }
              options={[
                {
                  value: 'metric',
                  label: tOnb('unitsMetric'),
                  description: tOnb('unitsMetricDesc'),
                },
                {
                  value: 'imperial',
                  label: tOnb('unitsImperial'),
                  description: tOnb('unitsImperialDesc'),
                },
              ]}
            />

            <Field label={tOnb('currencyLabel')} hint={tOnb('currencyHint')}>
              <Select
                name="currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                options={currencyOptions}
              />
            </Field>

            <RadioCards
              name="profile-experience"
              legend={tOnb('experienceLabel')}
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
                  label: tOnb('experienceBeginner'),
                  description: tOnb('experienceBeginnerDesc'),
                },
                {
                  value: 'intermediate',
                  label: tOnb('experienceIntermediate'),
                  description: tOnb('experienceIntermediateDesc'),
                },
                {
                  value: 'advanced',
                  label: tOnb('experienceAdvanced'),
                  description: tOnb('experienceAdvancedDesc'),
                },
              ]}
            />

            <fieldset className="flex flex-col gap-2 border-0 p-0 text-start">
              <legend className="text-sm font-medium text-ink">
                {tOnb('interestsLabel')}
              </legend>
              <p className="text-sm text-muted">{tOnb('interestsHint')}</p>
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

            <CardFooter className="mt-0 justify-end">
              <Button type="submit" variant="action" loading={savingProfile}>
                {t('saveButton')}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </Section>

      <Section
        id="profile-links"
        title={tPlans('page.title')}
        description={tPlans('page.description')}
      >
        <Card padding="lg">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/plans"
              className={getButtonClasses({ variant: 'secondary' })}
              data-testid="profile-plans-link"
            >
              {tPlans('page.openLink')}
            </Link>
            {initialProfile.role === 'reviewer' || initialProfile.role === 'admin' ? (
              <Link
                href="/admin"
                className={getButtonClasses({ variant: 'secondary' })}
                data-testid="profile-admin-link"
              >
                {tAdmin('hub.openLink')}
              </Link>
            ) : null}
          </div>
        </Card>
      </Section>

      <Section
        id="profile-region"
        title={tRegions('page.title')}
        description={tRegions('page.description')}
      >
        <Card padding="lg">
          <Link
            href="/region"
            className={getButtonClasses({ variant: 'secondary' })}
            data-testid="profile-region-link"
          >
            {tRegions('profileLink')}
          </Link>
        </Card>
      </Section>

      <Section
        id="profile-arabic-font"
        title={tPreferences('title')}
        description={tPreferences('help')}
      >
        <ArabicFontPicker />
      </Section>

      <Section
        id="profile-fixes"
        title={tFixes('share.sectionTitle')}
        description={tFixes('share.sectionDescription')}
      >
        <ShareFixesSetting
          initialShareFixes={initialProfile.shareFixes ?? true}
        />
      </Section>

      <Section
        id="profile-password"
        title={t('passwordTitle')}
        description={t('passwordDescription')}
      >
        <Card padding="lg">
          <form
            onSubmit={handleChangePassword}
            className="flex flex-col gap-4"
            noValidate
          >
            {passwordError ? (
              <Notice tone="danger" live>
                {passwordError}
              </Notice>
            ) : null}

            <Field label={t('currentPasswordLabel')} required>
              <Input
                type="password"
                name="currentPassword"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />
            </Field>

            <Field label={t('newPasswordLabel')} required>
              <Input
                type="password"
                name="newPassword"
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
            </Field>

            <Field label={t('confirmPasswordLabel')} required>
              <Input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </Field>

            <CardFooter className="mt-0 justify-end">
              <Button type="submit" variant="primary" loading={savingPassword}>
                {t('passwordSubmit')}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </Section>

      <Section
        id="profile-sessions"
        title={t('sessionsTitle')}
        description={t('sessionsDescription')}
      >
        <Card padding="lg">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              loading={signingOut}
              disabled={signingOutAll}
              onClick={() => void handleSignOut()}
            >
              <LogOut aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
              <span>{t('signOut')}</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              loading={signingOutAll}
              disabled={signingOut}
              onClick={() => void handleSignOutEverywhere()}
            >
              <LogOut aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
              <span>{t('signOutEverywhere')}</span>
            </Button>
          </div>
        </Card>
      </Section>

      <Section
        id="profile-data"
        title={t('dataTitle')}
        description={t('dataDescription')}
      >
        <Card padding="lg">
          <a
            href="/api/account/export"
            download="sanad-account-export.json"
            className={getButtonClasses({ variant: 'secondary' })}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            <span>{t('downloadData')}</span>
          </a>
        </Card>
      </Section>

      <Section
        id="profile-danger"
        title={t('dangerTitle')}
        description={t('dangerDescription')}
      >
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-4">
            <Notice tone="danger" title={t('dangerNoticeTitle')}>
              {t('dangerNoticeBody')}
            </Notice>
            <div>
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  setDeleteError(null);
                  setDeletePassword('');
                  setDeleteWord('');
                  setDeleteOpen(true);
                }}
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
                <span>{t('deleteButton')}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Dialog
        open={deleteOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteOpen(false);
          }
        }}
        title={t('deleteDialogTitle')}
        description={t('deleteDialogDescription', { word: expectedDeleteWord })}
        closeOnBackdropClick={!deleting}
      >
        <form
          onSubmit={handleDeleteAccount}
          className="flex flex-col gap-4"
          noValidate
        >
          {deleteError ? (
            <Notice tone="danger" live>
              {deleteError}
            </Notice>
          ) : null}

          <Field label={t('deletePasswordLabel')} required>
            <Input
              type="password"
              name="deletePassword"
              autoComplete="current-password"
              value={deletePassword}
              onChange={(event) => setDeletePassword(event.target.value)}
            />
          </Field>

          <Field
            label={t('deleteConfirmLabel', { word: expectedDeleteWord })}
            hint={t('deleteConfirmHint')}
            required
          >
            <Input
              type="text"
              name="deleteConfirmation"
              value={deleteWord}
              onChange={(event) => setDeleteWord(event.target.value)}
              placeholder={expectedDeleteWord}
            />
          </Field>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
            <Button
              type="button"
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteOpen(false)}
            >
              {tUi('actions.cancel')}
            </Button>
            <Button
              type="submit"
              variant="danger"
              loading={deleting}
              disabled={
                deletePassword.length === 0 ||
                !isValidDeleteConfirmation(deleteWord)
              }
            >
              {t('deleteConfirmButton')}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
