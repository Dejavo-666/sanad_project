import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { FileText } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Section,
  PageHeader,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { NAV_ITEMS } from '@/config/nav';
import { listTopCategories } from '@/modules/categories/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import { ProjectHeaderActions } from '@/modules/projects/components/ProjectHeaderActions';
import { ProjectTimeline } from '@/modules/projects/components/ProjectTimeline';
import { SimilarPanel } from '@/modules/projects/components/SimilarPanel';
import { AssistantSection } from '@/modules/projects/components/sections/AssistantSection';
import { DocumentsSection } from '@/modules/projects/components/sections/DocumentsSection';
import { FarmSection } from '@/modules/projects/components/sections/FarmSection';
import { GuideSection } from '@/modules/projects/components/sections/GuideSection';
import { IdentificationSection } from '@/modules/projects/components/sections/IdentificationSection';
import { RecordSection } from '@/modules/projects/components/sections/RecordSection';
import { SafetySection } from '@/modules/projects/components/sections/SafetySection';
import { getProject, listEvents } from '@/modules/projects/service';
import { PROJECT_STATUS_TONES } from '@/modules/projects/components/status-tone';
import {
  getAllowedStatusTransitions,
  type ProjectDetailView,
} from '@/modules/projects/types';
import { isAppError } from '@/lib/errors';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

// Which section slots are already filled in by their tasks. While every
// entry is false the page shows the honest note below ("Your project is
// saved..."); the task that fills a slot flips its entry to true.
const FILLED_SECTIONS = {
  identification: false, // task 10-identification
  documents: false, // task 11-documents
  safety: false, // task 13-safety-claims
  guide: false, // task 15-workspace
  assistant: false, // task 17-live-assistant
  record: false, // task 18-records-memory
  farm: true, // task 19-irrigation
} as const;

type ProjectPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, id } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });

  let project: ProjectDetailView;
  try {
    project = await getProject(user.id, id);
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      notFound();
    }
    throw error;
  }

  const [t, tDetail, categories, events, confirmedProduct] = await Promise.all([
    getTranslations('projects'),
    getTranslations('projects.detail'),
    listTopCategories(),
    listEvents(user.id, id),
    getConfirmedProduct(user.id, id).catch(() => null),
  ]);

  const allowedStatuses = getAllowedStatusTransitions(project.status);
  const photos = project.uploads.filter((upload) => upload.kind === 'image');
  const documents = project.uploads.filter((upload) => upload.kind !== 'image');
  const isAgriculture = project.categorySlug === 'agriculture';

  const expertEnabled =
    NAV_ITEMS.find((item) => item.key === 'expert')?.enabled === true;

  const anySectionFilled =
    FILLED_SECTIONS.identification ||
    FILLED_SECTIONS.documents ||
    FILLED_SECTIONS.safety ||
    FILLED_SECTIONS.guide ||
    FILLED_SECTIONS.assistant ||
    FILLED_SECTIONS.record ||
    (isAgriculture && FILLED_SECTIONS.farm);
  const statusTone = PROJECT_STATUS_TONES[project.status];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={t('detail.eyebrow')}
        title={project.title}
        backHref="/projects"
        backLabel={t('detail.backToProjects')}
        action={
          <ProjectHeaderActions
            project={{
              id: project.id,
              title: project.title,
              goal: project.goal,
              kind: project.kind,
              status: project.status,
              categorySlug: project.categorySlug,
            }}
            categories={categories}
            allowedStatuses={allowedStatuses}
            locale={pageLocale}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2" data-testid="project-badges">
        <Badge tone={statusTone}>{t(`status.${project.status}`)}</Badge>
        <Badge tone="neutral">{t(`kind.${project.kind}`)}</Badge>
        <span className="text-sm text-muted">
          {project.category
            ? t('detail.fieldLabelValue', {
                field: project.category.name[pageLocale],
              })
            : t('detail.noField')}
        </span>
      </div>

      <Section id="project-goal" title={tDetail('whatYouWrote')}>
        <Card padding="lg">
          <CardContent className="mt-0">
            <p className="max-w-[68ch] whitespace-pre-line text-base text-ink">
              {project.goal ?? tDetail('noGoalText')}
            </p>
          </CardContent>
        </Card>
      </Section>

      <Section id="project-photos" title={tDetail('photos')}>
        {photos.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {photos.map((photo) => (
              <li
                key={photo.id}
                className="overflow-hidden rounded-card border border-line bg-card"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
                <img
                  src={photo.thumbUrl ?? photo.url}
                  alt={photo.originalName}
                  width={400}
                  height={400}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{tDetail('noPhotos')}</p>
        )}
      </Section>

      {documents.length > 0 ? (
        <Section id="project-documents" title={tDetail('documents')}>
          <ul className="flex flex-col gap-2">
            {documents.map((document) => (
              <li key={document.id}>
                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center gap-2 rounded-control border border-line bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
                >
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">
                    <Tech>{document.originalName}</Tech>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {isAgriculture ? (
        <FarmSection project={project} />
      ) : null}
      <IdentificationSection project={project} />
      <SimilarPanel
        locale={pageLocale}
        text={project.goal ?? project.title}
        categorySlug={project.categorySlug}
        product={
          confirmedProduct
            ? {
                itemType: confirmedProduct.itemType,
                manufacturer: confirmedProduct.manufacturer,
                model: confirmedProduct.model,
                engineCode: confirmedProduct.engineCode,
              }
            : null
        }
        excludeProjectId={project.id}
        mode="project"
      />
      <DocumentsSection project={project} />
      <SafetySection project={project} />
      <GuideSection project={project} />
      <AssistantSection project={project} />
      <RecordSection project={project} />

      {!anySectionFilled ? (
        <Card padding="lg" data-testid="project-saved-note">
          <CardHeader>
            <h2 className="text-lg font-semibold text-ink">
              {tDetail('sectionsNoteTitle')}
            </h2>
          </CardHeader>
          <CardContent className="mt-2 flex flex-col items-start gap-3">
            <p className="max-w-[68ch] text-base text-muted">
              {tDetail('sectionsNote')}
            </p>
            {expertEnabled ? (
              <Link
                href="/expert"
                className="inline-flex min-h-11 items-center rounded-control bg-primary px-4 text-sm font-medium text-on-solid transition-colors duration-150 hover:bg-primary-hover"
              >
                <span>{tDetail('sectionsNoteLink')}</span>
              </Link>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Section id="project-timeline" title={tDetail('timeline')}>
        <ProjectTimeline events={events} locale={pageLocale} />
      </Section>
    </div>
  );
}
