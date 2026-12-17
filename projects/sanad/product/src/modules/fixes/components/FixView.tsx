'use client';

import { useState } from 'react';
import { Flag } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Field,
  LinkButton,
  Notice,
  RiskBadge,
  Tech,
  Textarea,
  TrustBadge,
} from '@/components/ui';
import type { FixView as FixLibraryView } from '@/modules/fixes/types';

export type FixViewProps = {
  fix: FixLibraryView;
  showReport?: boolean;
  showStartProject?: boolean;
};

function displayFixText(text: string, needLabel: string): string {
  if (!text) {
    return '';
  }
  return text.replace(
    /\{\{\s*(?:need\s*:\s*[^{}]+?|check)\s*\}\}/gi,
    needLabel,
  );
}

function textList(
  items: readonly string[],
  needLabel: string,
): string[] {
  return items
    .map((item) => displayFixText(item, needLabel).trim())
    .filter((item) => item.length > 0);
}

export function FixView({
  fix,
  showReport = true,
  showStartProject = true,
}: FixViewProps) {
  const t = useTranslations('fixes.page');
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  const [details, setDetails] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const needLabel = t('needValue');
  const content = fix.content;

  const projectDescription = [
    displayFixText(fix.faultKey, needLabel),
    ...(fix.symptoms ?? []).slice(0, 2).map((symptom) =>
      displayFixText(symptom, needLabel),
    ),
  ]
    .filter((part) => part.trim().length > 0)
    .join(' — ');
  const startHref = `/projects/new?text=${encodeURIComponent(projectDescription)}${
    fix.categorySlug
      ? `&category=${encodeURIComponent(fix.categorySlug)}`
      : ''
  }`;

  const submitReport = async () => {
    if (reporting) {
      return;
    }
    setReportError(null);
    setReporting(true);
    try {
      const response = await fetch(
        `/api/fixes/${encodeURIComponent(fix.id)}/report`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            reason: 'other',
            details: details.trim().length > 0 ? details.trim() : null,
          }),
        },
      );
      if (!response.ok) {
        setReportError(t('reportError'));
        setReporting(false);
        return;
      }
      setReported(true);
      setDetails('');
      setReporting(false);
    } catch {
      setReportError(t('reportError'));
      setReporting(false);
    }
  };

  const prepGroups: Array<{
    key: keyof typeof content.preparation;
    label: string;
  }> = [
    { key: 'workspace', label: t('preparation.workspace') },
    { key: 'inspect', label: t('preparation.inspect') },
    { key: 'isolate', label: t('preparation.isolate') },
    { key: 'precautions', label: t('preparation.precautions') },
    { key: 'checkBefore', label: t('preparation.checkBefore') },
    { key: 'unsuitableIf', label: t('preparation.unsuitableIf') },
  ];

  return (
    <div className="flex flex-col gap-6" data-testid="fix-page">
      <Card padding="lg">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">
              {displayFixText(fix.productType, needLabel)}
            </Badge>
            <RiskBadge level={fix.riskLevel} />
            <TrustBadge level={fix.trust} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink" dir="auto">
              {displayFixText(fix.faultKey, needLabel)}
            </h2>
            <p className="mt-1 text-sm text-muted" dir="auto">
              {t('productLabel')}:{' '}
              {displayFixText(fix.productType, needLabel)}
              {fix.manufacturer ? (
                <>
                  {' · '}
                  <Tech>{fix.manufacturer}</Tech>
                </>
              ) : null}
              {fix.modelKey ? (
                <>
                  {' · '}
                  <Tech>{fix.modelKey}</Tech>
                </>
              ) : null}
            </p>
          </div>
          {fix.symptoms.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('symptomsTitle')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                {fix.symptoms.map((symptom, index) => (
                  <li key={`${symptom}-${index}`} dir="auto">
                    {displayFixText(symptom, needLabel)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div data-testid="fix-counts">
            <h3 className="text-sm font-semibold text-muted">
              {t('countsTitle')}
            </h3>
            <div className="mt-1 flex flex-wrap gap-2">
              <Badge tone="success">
                {t('workedCount', { count: fix.solved })}
              </Badge>
              <Badge tone="warning">
                {t('notHelpedCount', { count: fix.notSolved })}
              </Badge>
            </div>
          </div>
          {showStartProject ? (
            <div className="flex flex-col items-start gap-1">
              <LinkButton
                href={startHref}
                variant="action"
                size="lg"
                data-testid="start-project-from-fix"
              >
                {t('startProject')}
              </LinkButton>
              <p className="text-sm text-muted">{t('startProjectHint')}</p>
            </div>
          ) : null}
        </div>
      </Card>

      <Card padding="lg">
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-ink">
            {t('sections.overview')}
          </h2>
          {content.overview.goal ? (
            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('overview.goal')}
              </h3>
              <p className="whitespace-pre-line text-base text-ink" dir="auto">
                {displayFixText(content.overview.goal, needLabel)}
              </p>
            </div>
          ) : null}
          {content.overview.finalResult ? (
            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('overview.finalResult')}
              </h3>
              <p className="whitespace-pre-line text-base text-ink" dir="auto">
                {displayFixText(content.overview.finalResult, needLabel)}
              </p>
            </div>
          ) : null}
          {content.overview.howItWorks ? (
            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('overview.howItWorks')}
              </h3>
              <p className="whitespace-pre-line text-base text-ink" dir="auto">
                {displayFixText(content.overview.howItWorks, needLabel)}
              </p>
            </div>
          ) : null}
          {content.overview.experience ? (
            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('overview.experience')}
              </h3>
              <p className="whitespace-pre-line text-sm text-ink" dir="auto">
                {displayFixText(content.overview.experience, needLabel)}
              </p>
            </div>
          ) : null}
          {content.overview.limitations.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('overview.limitations')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                {textList(content.overview.limitations, needLabel).map(
                  (item, index) => (
                    <li key={`limit-${index}`} dir="auto">
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
          ) : null}
        </div>
      </Card>

      {content.tools.length > 0 ? (
        <Card padding="lg">
          <h2 className="text-lg font-semibold text-ink">
            {t('sections.tools')}
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {content.tools.map((tool) => (
              <li
                key={tool.key || tool.name}
                className="rounded-control border border-line bg-page p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-ink" dir="auto">
                    {displayFixText(tool.name, needLabel)}
                  </p>
                  <Badge tone="neutral">
                    {t(`toolGroups.${tool.group}`)}
                  </Badge>
                </div>
                {tool.purpose ? (
                  <p className="mt-1 text-sm text-ink" dir="auto">
                    {t('tools.purpose')}:{' '}
                    {displayFixText(tool.purpose, needLabel)}
                  </p>
                ) : null}
                {tool.why ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('tools.why')}: {displayFixText(tool.why, needLabel)}
                  </p>
                ) : null}
                {tool.size ? (
                  <p className="mt-1 text-sm text-muted">
                    {t('tools.size')}:{' '}
                    <Tech>{displayFixText(tool.size, needLabel)}</Tech>
                  </p>
                ) : null}
                {tool.alternatives.length > 0 ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('tools.alternatives')}:{' '}
                    {textList(tool.alternatives, needLabel).join(', ')}
                  </p>
                ) : null}
                {tool.buyingTips ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('tools.buyingTips')}:{' '}
                    {displayFixText(tool.buyingTips, needLabel)}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {content.materials.length > 0 ? (
        <Card padding="lg">
          <h2 className="text-lg font-semibold text-ink">
            {t('sections.materials')}
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {content.materials.map((material) => (
              <li
                key={material.key || material.name}
                className="rounded-control border border-line bg-page p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-ink" dir="auto">
                    {displayFixText(material.name, needLabel)}
                  </p>
                  <Badge tone="neutral">
                    {t(`materialGroups.${material.group}`)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {t('materials.quantity')}:{' '}
                  <Tech>
                    {displayFixText(String(material.quantity), needLabel)}{' '}
                    {displayFixText(material.unit, needLabel)}
                  </Tech>
                </p>
                {material.spec ? (
                  <p className="mt-1 text-sm text-ink" dir="auto">
                    {t('materials.spec')}:{' '}
                    {displayFixText(material.spec, needLabel)}
                  </p>
                ) : null}
                {material.compatibility ? (
                  <p className="mt-1 text-sm text-ink" dir="auto">
                    {t('materials.compatibility')}:{' '}
                    {displayFixText(material.compatibility, needLabel)}
                  </p>
                ) : null}
                {material.note ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('materials.note')}:{' '}
                    {displayFixText(material.note, needLabel)}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {prepGroups.some(
        (group) => content.preparation[group.key].length > 0,
      ) ? (
        <Card padding="lg">
          <h2 className="text-lg font-semibold text-ink">
            {t('sections.preparation')}
          </h2>
          <div className="mt-3 flex flex-col gap-3">
            {prepGroups.map((group) => {
              const items = textList(
                content.preparation[group.key],
                needLabel,
              );
              if (items.length === 0) return null;
              return (
                <div key={group.key}>
                  <h3 className="text-sm font-semibold text-muted">
                    {group.label}
                  </h3>
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {items.map((item, index) => (
                      <li key={`${group.key}-${index}`} dir="auto">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {content.steps.length > 0 ? (
        <Card padding="lg">
          <h2 className="text-lg font-semibold text-ink">
            {t('sections.steps')}
          </h2>
          <ol className="mt-3 flex flex-col gap-4">
            {content.steps.map((step, index) => (
              <li
                key={step.key || index}
                className="rounded-control border border-line bg-page p-4"
              >
                <h3 className="text-base font-semibold text-ink" dir="auto">
                  {t('steps.step', { number: index + 1 })}:{' '}
                  {displayFixText(step.title, needLabel)}
                </h3>
                {step.goal ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('steps.goal')}: {displayFixText(step.goal, needLabel)}
                  </p>
                ) : null}
                {step.instructions.length > 0 ? (
                  <ol className="mt-2 flex list-decimal flex-col gap-1 ps-5 text-sm text-ink">
                    {textList(step.instructions, needLabel).map(
                      (instruction, instructionIndex) => (
                        <li key={`instr-${instructionIndex}`} dir="auto">
                          {instruction}
                        </li>
                      ),
                    )}
                  </ol>
                ) : null}
                {step.observe ? (
                  <p className="mt-2 text-sm text-ink" dir="auto">
                    {t('steps.observe')}:{' '}
                    {displayFixText(step.observe, needLabel)}
                  </p>
                ) : null}
                {step.doneWhen ? (
                  <p className="mt-2 text-sm text-ink" dir="auto">
                    {t('steps.doneWhen')}:{' '}
                    {displayFixText(step.doneWhen, needLabel)}
                  </p>
                ) : null}
                {step.mistakes.length > 0 ? (
                  <div className="mt-2">
                    <h4 className="text-sm font-semibold text-muted">
                      {t('steps.mistakes')}
                    </h4>
                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                      {textList(step.mistakes, needLabel).map(
                        (mistake, mistakeIndex) => (
                          <li key={`mistake-${mistakeIndex}`} dir="auto">
                            {mistake}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                ) : null}
                {step.problems.length > 0 ? (
                  <div className="mt-2">
                    <h4 className="text-sm font-semibold text-muted">
                      {t('steps.problems')}
                    </h4>
                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                      {step.problems.map((problem, problemIndex) => (
                        <li key={`problem-${problemIndex}`} dir="auto">
                          {displayFixText(problem.sign, needLabel)}
                          {problem.cause
                            ? ` — ${t('troubleshooting.causes')}: ${displayFixText(problem.cause, needLabel)}`
                            : ''}
                          {problem.action
                            ? ` — ${displayFixText(problem.action, needLabel)}`
                            : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {step.warnings.length > 0 ? (
                  <div className="mt-2">
                    <h4 className="text-sm font-semibold text-warning">
                      {t('steps.warnings')}
                    </h4>
                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                      {textList(step.warnings, needLabel).map(
                        (warning, warningIndex) => (
                          <li key={`warn-${warningIndex}`} dir="auto">
                            {warning}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                ) : null}
                {step.photoCheck ? (
                  <p className="mt-2 text-sm text-muted" dir="auto">
                    {t('steps.photoCheck')}:{' '}
                    {displayFixText(step.photoCheck, needLabel)}
                  </p>
                ) : null}
                {step.visualHint ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('steps.visualHint')}:{' '}
                    {displayFixText(step.visualHint, needLabel)}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      {content.troubleshooting.length > 0 ? (
        <Card padding="lg">
          <h2 className="text-lg font-semibold text-ink">
            {t('sections.troubleshooting')}
          </h2>
          <div className="mt-3 flex flex-col gap-3">
            {content.troubleshooting.map((item, index) => (
              <div
                key={`${item.problem}-${index}`}
                className="rounded-control border border-line bg-page p-3"
              >
                <h3 className="font-medium text-ink" dir="auto">
                  {displayFixText(item.problem, needLabel)}
                </h3>
                {item.signs ? (
                  <p className="mt-1 text-sm text-muted" dir="auto">
                    {t('troubleshooting.signs')}:{' '}
                    {displayFixText(item.signs, needLabel)}
                  </p>
                ) : null}
                {item.causes.length > 0 ? (
                  <p className="mt-1 text-sm text-ink" dir="auto">
                    {t('troubleshooting.causes')}:{' '}
                    {textList(item.causes, needLabel).join(', ')}
                  </p>
                ) : null}
                {item.diagnose.length > 0 ? (
                  <p className="mt-1 text-sm text-ink" dir="auto">
                    {t('troubleshooting.diagnose')}:{' '}
                    {textList(item.diagnose, needLabel).join(', ')}
                  </p>
                ) : null}
                {item.fix.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {textList(item.fix, needLabel).map(
                      (entry, entryIndex) => (
                        <li key={`fix-${entryIndex}`} dir="auto">
                          {entry}
                        </li>
                      ),
                    )}
                  </ul>
                ) : null}
                {item.replaceWhen ? (
                  <p className="mt-1 text-sm text-ink" dir="auto">
                    {t('troubleshooting.replaceWhen')}:{' '}
                    {displayFixText(item.replaceWhen, needLabel)}
                  </p>
                ) : null}
                {item.professionalWhen ? (
                  <p className="mt-1 text-sm text-warning" dir="auto">
                    {t('troubleshooting.professionalWhen')}:{' '}
                    {displayFixText(item.professionalWhen, needLabel)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Card padding="lg">
        <h2 className="text-lg font-semibold text-ink">
          {t('sections.finalCheck')}
        </h2>
        <div className="mt-3 flex flex-col gap-3 text-sm text-ink">
          {content.finalCheck.checklist.length > 0 ? (
            <div>
              <h3 className="font-semibold text-muted">
                {t('finalCheck.checklist')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                {content.finalCheck.checklist.map((item) => (
                  <li key={item.key || item.text} dir="auto">
                    {displayFixText(item.text, needLabel)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {content.finalCheck.tests.length > 0 ? (
            <div>
              <h3 className="font-semibold text-muted">
                {t('finalCheck.tests')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                {textList(content.finalCheck.tests, needLabel).map(
                  (item, index) => (
                    <li key={`test-${index}`} dir="auto">
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
          ) : null}
          {content.finalCheck.expected.length > 0 ? (
            <div>
              <h3 className="font-semibold text-muted">
                {t('finalCheck.expected')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                {textList(content.finalCheck.expected, needLabel).map(
                  (item, index) => (
                    <li key={`expected-${index}`} dir="auto">
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
          ) : null}
          {content.finalCheck.wrongSigns.length > 0 ? (
            <div>
              <h3 className="font-semibold text-muted">
                {t('finalCheck.wrongSigns')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                {textList(content.finalCheck.wrongSigns, needLabel).map(
                  (item, index) => (
                    <li key={`wrong-${index}`} dir="auto">
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
          ) : null}
          {content.finalCheck.maintenance.length > 0 ? (
            <div>
              <h3 className="font-semibold text-muted">
                {t('finalCheck.maintenance')}
              </h3>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                {textList(content.finalCheck.maintenance, needLabel).map(
                  (item, index) => (
                    <li key={`maint-${index}`} dir="auto">
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
          ) : null}
          {content.finalCheck.professionalInspection ? (
            <p dir="auto">
              {t('finalCheck.professionalInspection')}:{' '}
              {displayFixText(content.finalCheck.professionalInspection, needLabel)}
            </p>
          ) : null}
        </div>
      </Card>

      {content.emergency.stopSigns.length > 0 ||
      content.emergency.actions.length > 0 ? (
        <Card padding="lg">
          <h2 className="text-lg font-semibold text-danger">
            {t('sections.emergency')}
          </h2>
          <div className="mt-3 flex flex-col gap-3 text-sm text-ink">
            {content.emergency.stopSigns.length > 0 ? (
              <div>
                <h3 className="font-semibold text-muted">
                  {t('emergency.stopSigns')}
                </h3>
                <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                  {textList(content.emergency.stopSigns, needLabel).map(
                    (item, index) => (
                      <li key={`stop-${index}`} dir="auto">
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : null}
            {content.emergency.actions.length > 0 ? (
              <div>
                <h3 className="font-semibold text-muted">
                  {t('emergency.actions')}
                </h3>
                <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                  {textList(content.emergency.actions, needLabel).map(
                    (item, index) => (
                      <li key={`action-${index}`} dir="auto">
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : null}
          </div>
        </Card>
      ) : null}

      {showReport ? (
        <Card padding="lg">
          <div className="flex flex-col gap-3" data-testid="fix-report">
            <h2 className="text-lg font-semibold text-ink">
              {t('reportTitle')}
            </h2>
            <p className="text-sm text-muted">{t('reportHelp')}</p>
            {reported ? (
              <Notice tone="success" live>
                {t('reportSent')}
              </Notice>
            ) : null}
            {reportError ? (
              <Notice tone="danger" live>
                {reportError}
              </Notice>
            ) : null}
            <Field label={t('reportPlaceholder')}>
              {(control) => (
                <Textarea
                  id={control.id}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  placeholder={t('reportPlaceholder')}
                  maxLength={2000}
                  data-testid="fix-report-details"
                />
              )}
            </Field>
            <div>
              <Button
                type="button"
                variant="secondary"
                loading={reporting}
                disabled={reporting}
                onClick={() => void submitReport()}
                data-testid="report-fix-button"
              >
                <Flag aria-hidden="true" className="h-4 w-4" />
                <span>{t('reportButton')}</span>
              </Button>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
