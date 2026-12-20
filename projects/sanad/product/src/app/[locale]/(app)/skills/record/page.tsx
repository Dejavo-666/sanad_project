import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  LinkButton,
  Notice,
  PageHeader,
  Section,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { formatSkillDate } from '@/modules/skills/format';
import { PracticalSubmissionForm } from '@/modules/skills/components/PracticalSubmissionForm';
import { RecordDocument } from '@/modules/skills/components/RecordDocument';
import { SkillsPrintButton } from '@/modules/skills/components/PrintButton';
import {
  getLearningRecord,
  getPracticalTaskView,
  listLearnerSubmissions,
  listPracticalTasksForSkills,
  listProjectChoices,
  syncAchievements,
} from '@/modules/skills/service';
import type { PracticalSubmissionStatus } from '@/modules/skills/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type RecordPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function statusLabelKey(status: PracticalSubmissionStatus): string {
  switch (status) {
    case 'submitted':
      return 'statusSubmitted';
    case 'approved':
      return 'statusApproved';
    case 'returned':
      return 'statusReturned';
    case 'withdrawn':
      return 'statusWithdrawn';
  }
}

export default async function SkillsRecordPage({
  params,
  searchParams,
}: RecordPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const taskId = firstParam(query.task)?.trim();

  if (taskId) {
    const task = await getPracticalTaskView(taskId);
    if (!task) notFound();
    const [t, submissions, projectChoices] = await Promise.all([
      getTranslations('skills.practical'),
      listLearnerSubmissions(user.id, task.id),
      listProjectChoices(user.id),
    ]);
    const latest = submissions[0] ?? null;
    const instructions = task.instructions[pageLocale];
    const requiredPhotos = task.requiredPhotos?.[pageLocale] ?? [];
    const markingList = task.markingList[pageLocale];

    return (
      <div
        className="mx-auto flex w-full max-w-4xl flex-col gap-6"
        data-testid="practical-page"
      >
        <PageHeader
          eyebrow={t('eyebrow')}
          title={task.title[pageLocale]}
          description={task.description?.[pageLocale] ?? undefined}
          backHref={`/academy/course/${task.courseSlug}`}
          backLabel={t('backToModule')}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card padding="lg">
            <h2 className="text-lg font-semibold text-ink">
              {t('instructionsHeading')}
            </h2>
            <ol className="mt-3 flex list-decimal flex-col gap-2 ps-5 text-sm text-ink">
              {instructions.map((item, index) => (
                <li key={`instruction-${index}`} dir="auto">
                  {item}
                </li>
              ))}
            </ol>
          </Card>
          <div className="flex flex-col gap-4">
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-ink">
                {t('photosHeading')}
              </h2>
              <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-sm text-ink">
                {requiredPhotos.map((item, index) => (
                  <li key={`photo-${index}`} dir="auto">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
            <Card padding="lg">
              <h2 className="text-lg font-semibold text-ink">
                {t('markingHeading')}
              </h2>
              <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-sm text-ink">
                {markingList.map((item, index) => (
                  <li key={`marking-${index}`} dir="auto">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        {latest?.status === 'returned' ? (
          <Notice tone="warning" title={t('returnedTitle')}>
            <p>{t('returnedText')}</p>
            {latest.feedback ? (
              <div className="mt-2">
                <p className="font-medium">{t('feedbackLabel')}</p>
                <p dir="auto" className="mt-1">
                  {latest.feedback}
                </p>
              </div>
            ) : null}
          </Notice>
        ) : null}
        {latest?.status === 'withdrawn' ? (
          <Notice tone="warning" title={t('withdrawnTitle')}>
            <p>{t('withdrawnText')}</p>
            {latest.feedback ? (
              <div className="mt-2">
                <p className="font-medium">{t('feedbackLabel')}</p>
                <p dir="auto" className="mt-1">
                  {latest.feedback}
                </p>
              </div>
            ) : null}
          </Notice>
        ) : null}
        {latest?.status === 'approved' ? (
          <Notice tone="success" title={t('approvedTitle')}>
            <p>{t('approvedText')}</p>
          </Notice>
        ) : null}

        <Section title={t('formTitle')}>
          <Card padding="lg">
            <PracticalSubmissionForm
              taskId={task.id}
              locale={pageLocale}
              projectChoices={projectChoices}
              lockedStatus={latest?.status ?? null}
            />
          </Card>
        </Section>

        {submissions.length > 0 ? (
          <Section title={t('previousSubmissions')}>
            <ul className="flex flex-col gap-3">
              {submissions.map((submission) => (
                <li
                  key={submission.id}
                  className="flex flex-col gap-1 rounded-card border border-line bg-card p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        submission.status === 'approved'
                          ? 'success'
                          : submission.status === 'submitted'
                            ? 'info'
                            : 'warning'
                      }
                    >
                      {t(statusLabelKey(submission.status))}
                    </Badge>
                    <span className="text-xs text-muted">
                      <Tech>
                        {t('submittedOn', {
                          date: formatSkillDate(
                            submission.createdAt,
                            pageLocale,
                          ),
                        })}
                      </Tech>
                    </span>
                  </div>
                  {submission.feedback ? (
                    <p dir="auto" className="text-sm text-ink">
                      {submission.feedback}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
    );
  }

  await syncAchievements(user.id);
  const [t, record, tasks] = await Promise.all([
    getTranslations('skills.record'),
    getLearningRecord(user.id, pageLocale),
    listPracticalTasksForSkills(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden">
        <PageHeader
          eyebrow={t('eyebrow')}
          title={t('title')}
          description={t('description')}
          backHref="/skills"
          backLabel={t('backToSkills')}
          action={<SkillsPrintButton label={t('printButton')} />}
        />
      </div>

      <RecordDocument record={record} locale={pageLocale} />

      <Section
        id="practical-tasks-list"
        title={t('tasksTitle')}
        description={t('tasksDescription')}
        className="print:hidden"
      >
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {tasks.map((task) => (
            <li key={task.id} className="min-w-0">
              <Card padding="md" className="flex h-full flex-col gap-2">
                <h3 dir="auto" className="text-base font-semibold text-ink">
                  {task.title[pageLocale]}
                </h3>
                <p className="text-xs text-muted">
                  <Tech>
                    {task.level === 1 ? '1' : String(task.level)}
                  </Tech>
                </p>
                <div>
                  <LinkButton
                    href={`/skills/record?task=${encodeURIComponent(task.id)}`}
                    variant="secondary"
                    size="md"
                  >
                    <span>{t('taskLink')}</span>
                  </LinkButton>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
