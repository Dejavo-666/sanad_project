'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, Notice } from '@/components/ui';
import type { LocaleCode, ProjectKind, RiskLevel } from '@/db/schema';
import { StartExampleButton } from './StartExampleButton';

export type ExamplesPanelExample = {
  key: string;
  category: string;
  kind: ProjectKind;
  expectedRiskLevel: RiskLevel;
  title: string;
  description: string;
};

export type ExamplesPanelProps = {
  examples: readonly ExamplesPanelExample[];
  locale: LocaleCode;
  context?: 'home' | 'category';
};

export function ExamplesPanel({
  examples,
  locale,
  context = 'home',
}: ExamplesPanelProps) {
  const t = useTranslations('examples');

  if (examples.length === 0) {
    return null;
  }

  const title = context === 'category' ? t('categoryTitle') : t('sectionTitle');
  const description =
    context === 'category' ? t('categoryDescription') : t('sectionDescription');

  return (
    <section
      className="flex flex-col gap-4"
      data-testid="examples-panel"
      aria-labelledby="examples-panel-title"
    >
      <div>
        <h2
          id="examples-panel-title"
          className="text-xl font-semibold text-ink"
        >
          {title}
        </h2>
        <p className="mt-1 max-w-[68ch] text-sm text-muted">{description}</p>
      </div>

      <div data-testid="examples-not-recording">
        <Notice tone="info">{t('notRecording')}</Notice>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {examples.map((example) => (
          <li key={example.key} className="min-w-0">
            <Card
              padding="md"
              data-testid={`example-card-${example.key}`}
              className="flex h-full flex-col"
            >
              <CardContent className="mt-0 flex h-full flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-line bg-page px-2.5 py-1 text-xs font-medium text-muted">
                    {t(`risk.${example.expectedRiskLevel}`)}
                  </span>
                </div>
                <h3
                  className="text-base font-semibold text-ink"
                  dir="auto"
                >
                  {example.title}
                </h3>
                <p
                  className="flex-1 text-sm text-muted"
                  dir="auto"
                >
                  {example.description}
                </p>
                <div className="pt-1">
                  <StartExampleButton
                    exampleKey={example.key}
                    locale={locale}
                    category={example.category}
                    kind={example.kind}
                    title={example.title}
                    description={example.description}
                  />
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
