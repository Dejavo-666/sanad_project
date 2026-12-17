import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/ui';
import type { LocaleCode, ProjectStatus } from '@/db/schema';
import type { ProjectEventView } from '../types';

export type ProjectTimelineProps = {
  events: readonly ProjectEventView[];
  locale: LocaleCode;
};

function formatEventDate(iso: string, locale: LocaleCode): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

function isProjectStatus(value: unknown): value is ProjectStatus {
  return (
    value === 'draft' ||
    value === 'identifying' ||
    value === 'ready' ||
    value === 'active' ||
    value === 'paused' ||
    value === 'completed' ||
    value === 'abandoned'
  );
}

export async function ProjectTimeline({ events, locale }: ProjectTimelineProps) {
  const t = await getTranslations('projects');
  const tStatus = await getTranslations('projects.status');

  if (events.length === 0) {
    return (
      <Card padding="md">
        <p className="text-sm text-muted">{t('detail.timelineEmpty')}</p>
      </Card>
    );
  }

  return (
    <ol className="flex flex-col gap-3" data-testid="project-timeline">
      {events.map((event) => {
        const date = formatEventDate(event.createdAt, locale);

        let sentence: string;
        switch (event.type) {
          case 'created':
            sentence = t('timeline.created');
            break;
          case 'updated':
            sentence = t('timeline.updated');
            break;
          case 'status_changed': {
            const from = event.data.from;
            const to = event.data.to;
            sentence = t('timeline.status_changed', {
              from: isProjectStatus(from) ? tStatus(from) : String(from ?? ''),
              to: isProjectStatus(to) ? tStatus(to) : String(to ?? ''),
            });
            break;
          }
          case 'photos_added': {
            const rawCount = event.data.count;
            const count =
              typeof rawCount === 'number' && Number.isFinite(rawCount)
                ? Math.max(1, Math.round(rawCount))
                : 1;
            sentence = t('timeline.photos_added', { count });
            break;
          }
          case 'identification_proposed': {
            const version = event.data.version;
            sentence =
              typeof version === 'number'
                ? t('timeline.identification_proposed_version', { version })
                : t('timeline.identification_proposed');
            break;
          }
          case 'identification_confirmed': {
            const doubtful = event.data.confirmedWithDoubt === true;
            sentence = doubtful
              ? t('timeline.identification_confirmed_doubt')
              : t('timeline.identification_confirmed');
            break;
          }
          case 'guide_created':
          case 'guide_saved':
            sentence = t('timeline.guide_created');
            break;
          case 'step_done':
            sentence = t('timeline.step_done');
            break;
          case 'stopped':
            sentence = t('timeline.stopped');
            break;
          default:
            sentence = t('timeline.other');
            break;
        }

        return (
          <li
            key={event.id}
            className="flex flex-col gap-1 rounded-card border border-line bg-card p-4 text-start"
          >
            <p className="text-sm font-medium text-ink">{sentence}</p>
            <p className="text-xs text-muted">{date}</p>
          </li>
        );
      })}
    </ol>
  );
}
