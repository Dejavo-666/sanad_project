'use client';

import { useMemo, useState } from 'react';
import {
  Check,
  CircleCheck,
  Info,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Notice,
  RiskBadge,
  Section,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import type {
  RiskAssessment,
  SafetyChecklistState,
} from '../types';
import { EmergencyBox } from './EmergencyBox';
import { StopButton } from './StopButton';

export type SafetyPanelProps = {
  projectId: string;
  locale: LocaleCode;
  assessment: RiskAssessment;
  checklist: SafetyChecklistState[];
  country: string | null;
};

function textFor(
  value: { en: string; ar: string } | null | undefined,
  locale: LocaleCode,
): string {
  if (!value) {
    return '';
  }
  return (locale === 'ar' ? value.ar : value.en).trim();
}

export function SafetyPanel({
  projectId,
  locale,
  assessment,
  checklist: initialChecklist,
  country,
}: SafetyPanelProps) {
  const t = useTranslations('safety');
  const router = useRouter();
  const [checklist, setChecklist] = useState<SafetyChecklistState[]>(
    initialChecklist,
  );
  // A new assessment (the job changed) comes with its own boxes.
  const [assessedAt, setAssessedAt] = useState(assessment.assessedAt);
  if (assessedAt !== assessment.assessedAt) {
    setAssessedAt(assessment.assessedAt);
    setChecklist(initialChecklist);
  }
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);

  const checkedByKey = useMemo(
    () => new Map(checklist.map((item) => [item.itemKey, item.checked])),
    [checklist],
  );

  const isHigh = assessment.level === 'high';
  const isProfessionalOnly = assessment.level === 'professional_only';
  const allChecked =
    checklist.length > 0 && checklist.every((item) => item.checked);
  const confirmed = isHigh && allChecked;

  const handleToggle = async (itemKey: string, checked: boolean) => {
    setPendingKey(itemKey);
    setSaveError(false);
    const previous = checklist;
    setChecklist((items) =>
      items.map((item) =>
        item.itemKey === itemKey ? { ...item, checked } : item,
      ),
    );
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/risk`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ itemKey, checked }),
        },
      );
      if (!response.ok) {
        setChecklist(previous);
        setSaveError(true);
        return;
      }
      const payload = (await response.json()) as {
        checklist?: SafetyChecklistState[];
      };
      const serverChecklist = Array.isArray(payload.checklist)
        ? payload.checklist
        : null;
      if (serverChecklist) {
        const serverByKey = new Map(
          serverChecklist.map((item) => [item.itemKey, item.checked]),
        );
        setChecklist((items) =>
          items.map((item) =>
            item.itemKey === itemKey
              ? {
                  ...item,
                  checked: serverByKey.get(itemKey) ?? checked,
                }
              : item,
          ),
        );
      }
      // The guide section is rendered on the server from the saved checklist,
      // so "Create my guide" unlocks (or locks again) only after a refresh.
      // Refresh when every box is ticked now or was before this save (ticks
      // made quickly one after another may each see an older list).
      const before =
        previous.length > 0 && previous.every((item) => item.checked);
      const after = serverChecklist
        ? serverChecklist.length > 0 &&
          serverChecklist.every((item) => item.checked)
        : previous.length > 0 &&
          previous.every((item) =>
            item.itemKey === itemKey ? checked : item.checked,
          );
      if (before || after) {
        router.refresh();
      }
    } catch {
      setChecklist(previous);
      setSaveError(true);
    } finally {
      setPendingKey(null);
    }
  };

  const reasonTexts = assessment.reasons
    .map((reason) => textFor(reason.text, locale))
    .filter((text, index, list) => text.length > 0 && list.indexOf(text) === index);

  return (
    <Section
      id="project-safety"
      title={t('section.title')}
      description={t('section.description')}
      action={
        <StopButton country={country} locale={locale} projectId={projectId} />
      }
    >
      <div className="flex flex-col gap-4" data-testid="safety-section">
        <Card padding="md" data-testid="safety-assessment">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge level={assessment.level} />
              {isProfessionalOnly ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-danger">
                  <ShieldAlert aria-hidden="true" className="h-4 w-4" />
                  {t('professionalOnly.short')}
                </span>
              ) : null}
            </div>
            {assessment.professional ? (
              <span className="text-sm text-muted">
                {t('professionalLabel')}{' '}
                <strong className="font-medium text-ink">
                  {textFor(assessment.professional, locale)}
                </strong>
              </span>
            ) : null}
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {isProfessionalOnly ? (
              <Notice tone="danger" title={t('professionalOnly.title')} live>
                <p>{t('professionalOnly.body')}</p>
                <p className="mt-2">{t('professionalOnly.onlyExplain')}</p>
              </Notice>
            ) : null}

            {reasonTexts.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Info aria-hidden="true" className="h-4 w-4 text-primary" />
                  <span>{t('reasonsTitle')}</span>
                </h3>
                <ul className="flex list-disc flex-col gap-1 ps-5 text-sm text-muted">
                  {reasonTexts.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {assessment.hazards.length > 0 ? (
              <div className="flex flex-col gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <TriangleAlert
                    aria-hidden="true"
                    className="h-4 w-4 text-warning"
                  />
                  <span>{t('hazardsTitle')}</span>
                </h3>
                <ul className="flex flex-col gap-2">
                  {assessment.hazards.map((hazard) => {
                    const title = textFor(hazard.title, locale);
                    const why = textFor(hazard.why, locale);
                    const whatToDo = textFor(hazard.whatToDo, locale);
                    return (
                      <li
                        key={hazard.id}
                        className="rounded-control border border-line bg-page p-3"
                      >
                        <p className="text-sm font-semibold text-ink">
                          {title}
                        </p>
                        {why && why !== title ? (
                          <p className="mt-1 text-sm text-muted">{why}</p>
                        ) : null}
                        {whatToDo && whatToDo !== title ? (
                          <p className="mt-2 whitespace-pre-line text-sm text-ink">
                            {whatToDo}
                          </p>
                        ) : null}
                        {hazard.professional ? (
                          <p className="mt-2 text-xs font-medium text-muted">
                            {t('professionalLabel')}{' '}
                            {textFor(hazard.professional, locale)}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            {assessment.missingInformation.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <h3 className="text-sm font-semibold text-ink">
                  {t('missingTitle')}
                </h3>
                <ul className="flex list-disc flex-col gap-1 ps-5 text-sm text-muted">
                  {assessment.missingInformation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {isProfessionalOnly && assessment.requirements.length > 0 ? (
          <Card padding="md" data-testid="safety-professional-requirements">
            <CardHeader>
              <h3 className="text-base font-semibold text-ink">
                {t('professionalRequirementsTitle')}
              </h3>
            </CardHeader>
            <CardContent>
              <ul className="flex list-disc flex-col gap-1.5 ps-5 text-sm text-ink">
                {assessment.requirements.map((requirement) => (
                  <li key={requirement.itemKey}>
                    {textFor(requirement.text, locale)}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}

        {isHigh ? (
          <Card padding="md" data-testid="safety-checklist-card">
            <CardHeader>
              <h3 className="flex items-center gap-1.5 text-base font-semibold text-ink">
                <Check
                  aria-hidden="true"
                  className="h-4 w-4 text-primary"
                />
                <span>{t('checklistTitle')}</span>
              </h3>
              <p className="text-sm text-muted">{t('checklistDescription')}</p>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <ul className="flex flex-col gap-1" data-testid="safety-checklist">
                {assessment.requirements.map((requirement) => {
                  const key = requirement.itemKey;
                  const checked = checkedByKey.get(key) ?? false;
                  return (
                    <li
                      key={key}
                      data-testid={`safety-item-${key}`}
                      data-checked={checked ? 'true' : 'false'}
                    >
                      <Checkbox
                        id={`safety-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`}
                        label={textFor(requirement.text, locale)}
                        checked={checked}
                        disabled={pendingKey === key}
                        onChange={(event) =>
                          void handleToggle(key, event.target.checked)
                        }
                      />
                    </li>
                  );
                })}
              </ul>

              {saveError ? (
                <Notice tone="danger" live>
                  {t('saveError')}
                </Notice>
              ) : null}

              {confirmed ? (
                <div data-testid="safety-confirmed">
                  <Notice tone="success" title={t('confirmedTitle')} live>
                    <span className="inline-flex items-center gap-1.5">
                      <CircleCheck
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-success"
                      />
                      <span>{t('confirmedBody')}</span>
                    </span>
                  </Notice>
                </div>
              ) : (
                <div data-testid="safety-not-confirmed">
                  <Notice tone="warning" title={t('notConfirmedTitle')}>
                    <span>
                      {t('notConfirmedBody', {
                        done: checklist.filter((item) => item.checked).length,
                        total: checklist.length,
                      })}
                    </span>
                  </Notice>
                </div>
              )}
            </CardContent>
          </Card>
        ) : null}

        {!isHigh && !isProfessionalOnly && assessment.requirements.length > 0 ? (
          <Card padding="md">
            <CardHeader>
              <h3 className="text-base font-semibold text-ink">
                {t('requirementsTitle')}
              </h3>
            </CardHeader>
            <CardContent>
              <ul className="flex list-disc flex-col gap-1.5 ps-5 text-sm text-ink">
                {assessment.requirements.map((requirement) => (
                  <li key={requirement.itemKey}>
                    {textFor(requirement.text, locale)}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}

        <Card padding="md" data-testid="safety-emergency-card">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">
                {t('emergencyBoxTitle')}
              </h3>
              <p className="mt-0.5 text-sm text-muted">
                {t('emergencyBoxDescription')}
              </p>
            </div>
            {country ? (
              <span className="text-xs text-muted">
                <Tech>{country.toUpperCase()}</Tech>
              </span>
            ) : null}
          </CardHeader>
          <CardContent>
            <EmergencyBox country={country} locale={locale} />
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
