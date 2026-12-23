'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Field, Input, Notice, Textarea } from '@/components/ui';
import type { GuideContent } from '@/modules/guides/types';
import { LinesField } from './LinesField';
import { useStudioAction } from './useStudioAction';

const FIX_PROBLEMS = ['not_editable', 'privacy', 'claims', 'safety', 'raw_code'];

type CheckIssue = { code?: string; path?: string; message?: string };

export function FixEditForm({
  fixId,
  version,
  initial,
}: {
  fixId: string;
  version: number;
  initial: GuideContent;
}) {
  const t = useTranslations('studio');
  const tFixes = useTranslations('fixes');
  const [draft, setDraft] = useState<GuideContent>(() => structuredClone(initial));
  const [note, setNote] = useState('');
  const { busy, error, setError, run } = useStudioAction();
  const [problems, setProblems] = useState<CheckIssue[]>([]);
  const [saved, setSaved] = useState(false);

  const update = (mutate: (next: GuideContent) => void) => {
    setDraft((current) => {
      const next = structuredClone(current);
      mutate(next);
      return next;
    });
    setSaved(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaved(false);
    setProblems([]);
    const result = await run<{
      error?: { details?: { issues?: CheckIssue[] } };
    }>(`/api/admin/content/fixes/${fixId}`, {
      action: 'edit',
      content: draft,
      note: note.trim() || null,
      expectedVersion: version,
    });
    if (result.ok) {
      setNote('');
      setSaved(true);
      return;
    }
    if (result.detail === 'fix_check_failed') {
      setError(t('fixes.checkFailed'));
      setProblems(result.data?.error?.details?.issues ?? []);
    }
  };

  const lineField = (
    label: string,
    items: string[],
    set: (next: string[]) => void,
  ) => (
    <LinesField label={label} hint={t('fixes.linesHelp')} items={items} onChange={set} />
  );

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="fix-edit-form">
      <h2 className="text-base font-semibold text-ink">{t('fixes.edit')}</h2>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {saved ? <Notice tone="success" live>{t('fixes.saved')}</Notice> : null}
      {problems.length > 0 ? (
        <ul className="list-disc space-y-1 ps-5 text-sm text-ink" data-testid="fix-problems">
          {problems.map((problem, index) => (
            <li key={`${problem.path}-${index}`}>
              {FIX_PROBLEMS.includes(problem.code ?? '')
                ? t(`fixes.problems.${problem.code}` as never)
                : t('fixes.problems.not_editable')}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="text-sm text-muted">{t('fixes.editHelp')}</p>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-ink">{tFixes('page.sections.overview')}</h3>
          <Field label={tFixes('page.overview.goal')}>
            <Textarea value={draft.overview.goal} onChange={(e) => update((c) => { c.overview.goal = e.target.value; })} rows={2} />
          </Field>
          <Field label={tFixes('page.overview.finalResult')}>
            <Textarea value={draft.overview.finalResult} onChange={(e) => update((c) => { c.overview.finalResult = e.target.value; })} rows={2} />
          </Field>
          <Field label={tFixes('page.overview.howItWorks')}>
            <Textarea value={draft.overview.howItWorks} onChange={(e) => update((c) => { c.overview.howItWorks = e.target.value; })} rows={3} />
          </Field>
          <Field label={tFixes('page.overview.experience')}>
            <Textarea value={draft.overview.experience} onChange={(e) => update((c) => { c.overview.experience = e.target.value; })} rows={2} />
          </Field>
          {lineField(tFixes('page.overview.limitations'), draft.overview.limitations, (next) => update((c) => { c.overview.limitations = next; }))}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-ink">{tFixes('page.sections.preparation')}</h3>
          {(['workspace', 'inspect', 'isolate', 'precautions', 'checkBefore', 'unsuitableIf'] as const).map((key) => (
            <div key={key}>
              {lineField(tFixes(`page.preparation.${key}`), draft.preparation[key], (next) => update((c) => { c.preparation[key] = next; }))}
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-ink">{tFixes('page.sections.steps')}</h3>
          {draft.steps.map((step, index) => (
            <Card key={`${step.key}-${index}`} padding="md" className="flex flex-col gap-3">
              <h4 className="text-sm font-semibold text-ink">
                {tFixes('page.steps.step', { number: index + 1 })}
              </h4>
              <Field label={t('fixes.stepTitle')}>
                <Input value={step.title} onChange={(e) => update((c) => { c.steps[index]!.title = e.target.value; })} />
              </Field>
              <Field label={tFixes('page.steps.goal')}>
                <Textarea value={step.goal} onChange={(e) => update((c) => { c.steps[index]!.goal = e.target.value; })} rows={2} />
              </Field>
              {lineField(tFixes('page.steps.instructions'), step.instructions, (next) => update((c) => { c.steps[index]!.instructions = next; }))}
              <Field label={tFixes('page.steps.observe')}>
                <Textarea value={step.observe} onChange={(e) => update((c) => { c.steps[index]!.observe = e.target.value; })} rows={2} />
              </Field>
              <Field label={tFixes('page.steps.doneWhen')}>
                <Textarea value={step.doneWhen} onChange={(e) => update((c) => { c.steps[index]!.doneWhen = e.target.value; })} rows={2} />
              </Field>
              {lineField(tFixes('page.steps.mistakes'), step.mistakes, (next) => update((c) => { c.steps[index]!.mistakes = next; }))}
              {step.problems.map((problem, problemIndex) => (
                <div key={problemIndex} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(['sign', 'cause', 'action'] as const).map((key) => (
                    <Field key={key} label={t(`fixes.problem.${key}`)}>
                      <Textarea value={problem[key]} onChange={(e) => update((c) => { c.steps[index]!.problems[problemIndex]![key] = e.target.value; })} rows={2} />
                    </Field>
                  ))}
                </div>
              ))}
              {lineField(tFixes('page.steps.warnings'), step.warnings, (next) => update((c) => { c.steps[index]!.warnings = next; }))}
            </Card>
          ))}
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-ink">{tFixes('page.sections.troubleshooting')}</h3>
          {draft.troubleshooting.map((item, index) => (
            <Card key={index} padding="md" className="flex flex-col gap-3">
              <Field label={tFixes('page.faultLabel')}>
                <Input value={item.problem} onChange={(e) => update((c) => { c.troubleshooting[index]!.problem = e.target.value; })} />
              </Field>
              <Field label={tFixes('page.troubleshooting.signs')}>
                <Textarea value={item.signs} onChange={(e) => update((c) => { c.troubleshooting[index]!.signs = e.target.value; })} rows={2} />
              </Field>
              {lineField(tFixes('page.troubleshooting.causes'), item.causes, (next) => update((c) => { c.troubleshooting[index]!.causes = next; }))}
              {lineField(tFixes('page.troubleshooting.diagnose'), item.diagnose, (next) => update((c) => { c.troubleshooting[index]!.diagnose = next; }))}
              {lineField(tFixes('page.troubleshooting.fix'), item.fix, (next) => update((c) => { c.troubleshooting[index]!.fix = next; }))}
              <Field label={tFixes('page.troubleshooting.replaceWhen')}>
                <Input value={item.replaceWhen ?? ''} onChange={(e) => update((c) => { c.troubleshooting[index]!.replaceWhen = e.target.value || undefined; })} />
              </Field>
              <Field label={tFixes('page.troubleshooting.professionalWhen')}>
                <Input value={item.professionalWhen ?? ''} onChange={(e) => update((c) => { c.troubleshooting[index]!.professionalWhen = e.target.value || undefined; })} />
              </Field>
            </Card>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-ink">{tFixes('page.sections.finalCheck')}</h3>
          {draft.finalCheck.checklist.map((item, index) => (
            <Field key={`${item.key}-${index}`} label={tFixes('page.finalCheck.checklist')}>
              <Input value={item.text} onChange={(e) => update((c) => { c.finalCheck.checklist[index]!.text = e.target.value; })} />
            </Field>
          ))}
          {lineField(tFixes('page.finalCheck.tests'), draft.finalCheck.tests, (next) => update((c) => { c.finalCheck.tests = next; }))}
          {lineField(tFixes('page.finalCheck.expected'), draft.finalCheck.expected, (next) => update((c) => { c.finalCheck.expected = next; }))}
          {lineField(tFixes('page.finalCheck.wrongSigns'), draft.finalCheck.wrongSigns, (next) => update((c) => { c.finalCheck.wrongSigns = next; }))}
          {lineField(tFixes('page.finalCheck.maintenance'), draft.finalCheck.maintenance, (next) => update((c) => { c.finalCheck.maintenance = next; }))}
          <Field label={tFixes('page.finalCheck.professionalInspection')}>
            <Input value={draft.finalCheck.professionalInspection ?? ''} onChange={(e) => update((c) => { c.finalCheck.professionalInspection = e.target.value || undefined; })} />
          </Field>
        </section>

        <Field label={t('versions.note')}>
          <Input value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} />
        </Field>
        <div>
          <Button type="submit" variant="primary" loading={busy}>
            {t('fixes.save')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
