import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, PageHeader, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { getGuideState } from '@/modules/guides/service';
import { getEnv } from '@/lib/env';
import { isAppError } from '@/lib/errors';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type GuidePreviewPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function GuidePreviewPage({ params }: GuidePreviewPageProps) {
  const isAvailable =
    process.env.NODE_ENV !== 'production' || getEnv().ALLOW_TEST_AI;
  if (!isAvailable) {
    notFound();
  }

  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const t = await getTranslations('guides');

  let state;
  try {
    state = await getGuideState(user.id, id);
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      notFound();
    }
    throw error;
  }

  const guide = state.activeGuide;
  if (!guide) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <PageHeader
          eyebrow={t('title')}
          title={t('previewTitle')}
          backHref={`/projects/${id}`}
          backLabel={t('title')}
        />
        <Card padding="lg">
          <CardContent className="mt-0 text-base text-muted">
            {t('previewEmpty')}
          </CardContent>
        </Card>
      </div>
    );
  }

  const content = guide.content;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        eyebrow={t('title')}
        title={t('previewTitle')}
        description={t('previewReadOnly')}
        backHref={`/projects/${id}`}
        backLabel={t('title')}
      />

      <Section title={t('sections.overview')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
            <p className="whitespace-pre-line">{content.overview.goal}</p>
            <p className="whitespace-pre-line">{content.overview.finalResult}</p>
            <p className="whitespace-pre-line">{content.overview.howItWorks}</p>
            {content.overview.limitations.length > 0 ? (
              <ul className="list-disc space-y-1 ps-5">
                {content.overview.limitations.map((limitation, index) => (
                  <li key={`limitation-${index}`}>{limitation}</li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.tools')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3">
            {content.tools.map((tool) => (
              <div key={tool.key} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
                <p className="font-semibold text-ink">{tool.name}</p>
                <p className="text-sm text-muted">{tool.purpose}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.materials')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3">
            {content.materials.map((material) => (
              <div key={material.key} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
                <p className="font-semibold text-ink">
                  {material.name}{' '}
                  <span className="font-normal text-muted">
                    {material.quantity} {material.unit}
                  </span>
                </p>
                {material.note ? <p className="text-sm text-muted">{material.note}</p> : null}
              </div>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.preparation')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
            {[
              ...content.preparation.workspace,
              ...content.preparation.inspect,
              ...content.preparation.isolate,
              ...content.preparation.precautions,
              ...content.preparation.checkBefore,
              ...content.preparation.unsuitableIf,
            ].map((item, index) => (
              <p key={`preparation-${index}`} className="whitespace-pre-line">
                {item}
              </p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.steps')}>
        <div className="flex flex-col gap-4">
          {content.steps.map((step, index) => (
            <Card key={step.key} padding="lg">
              <CardHeader>
                <h2 className="text-lg font-semibold text-ink">
                  {index + 1}. {step.title}
                </h2>
              </CardHeader>
              <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
                <p className="whitespace-pre-line">{step.goal}</p>
                <ul className="list-disc space-y-1 ps-5">
                  {step.instructions.map((instruction, instructionIndex) => (
                    <li key={`instruction-${step.key}-${instructionIndex}`} className="whitespace-pre-line">
                      {instruction}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-muted">{step.doneWhen}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={t('sections.troubleshooting')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
            {content.troubleshooting.map((item, index) => (
              <div key={`trouble-${index}`} className="flex flex-col gap-1">
                <p className="font-semibold">{item.problem}</p>
                <p className="whitespace-pre-line text-sm text-muted">{item.signs}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.finalCheck')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
            {content.finalCheck.checklist.map((item) => (
              <p key={item.key}>{item.text}</p>
            ))}
            {content.finalCheck.tests.map((test, index) => (
              <p key={`test-${index}`}>{test}</p>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.emergency')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
            {[...content.emergency.stopSigns, ...content.emergency.actions].map(
              (item, index) => (
                <p key={`emergency-${index}`} className="whitespace-pre-line">
                  {item}
                </p>
              ),
            )}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.sources')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
            {content.sources.map((source, index) => (
              <p key={`source-${index}`} className="whitespace-pre-line">
                {source.title} — {source.pages}
              </p>
            ))}
          </CardContent>
        </Card>
      </Section>
    </div>
  );
}
