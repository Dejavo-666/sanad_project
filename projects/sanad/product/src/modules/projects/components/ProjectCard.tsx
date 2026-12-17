import { getTranslations } from 'next-intl/server';
import { Badge, Card, CardContent } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import type { ProjectView } from '../types';
import { PROJECT_STATUS_TONES } from './status-tone';

export type ProjectCardProps = {
  project: ProjectView;
  locale: LocaleCode;
  showUpdated?: boolean;
};

function formatUpdatedDate(iso: string, locale: LocaleCode): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export async function ProjectCard({
  project,
  locale,
  showUpdated = true,
}: ProjectCardProps) {
  const t = await getTranslations('projects');

  return (
    <Card as="article" padding="md" className="flex h-full flex-col gap-3" data-project-id={project.id}>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={PROJECT_STATUS_TONES[project.status]}>
            {t(`status.${project.status}`)}
          </Badge>
          <Badge tone="neutral">{t(`kind.${project.kind}`)}</Badge>
          {project.categoryName ? (
            <span className="text-sm text-muted">
              {project.categoryName[locale]}
            </span>
          ) : null}
        </div>

        <h3 className="min-w-0 text-lg font-semibold text-ink">
          <Link
            href={`/projects/${project.id}`}
            className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
          >
            <span className="break-words">{project.title}</span>
          </Link>
        </h3>

        {project.goal ? (
          <p className="line-clamp-2 max-w-[68ch] text-sm text-muted">
            {project.goal}
          </p>
        ) : null}
      </div>

      {showUpdated ? (
        <CardContent className="mt-auto text-xs text-muted">
          {t('list.updated', { date: formatUpdatedDate(project.updatedAt, locale) })}
        </CardContent>
      ) : null}
    </Card>
  );
}
