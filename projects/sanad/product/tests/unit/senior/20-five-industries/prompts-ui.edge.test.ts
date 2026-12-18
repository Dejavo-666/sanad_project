import {
  createElement,
  type ComponentType,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import arExamples from '../../../../messages/ar/examples.json';
import enExamples from '../../../../messages/en/examples.json';
import { RISK_LEVELS } from '@/lib/trust';
import { buildAssistantSystemPrompt } from '@/modules/assistant/prompts';
import { buildFactExtractSystemPrompt } from '@/modules/claims/prompts';
import {
  buildDocumentDescribeSystemPrompt,
  buildDocumentOcrSystemPrompt,
  buildQueryTranslateSystemPrompt,
} from '@/modules/documents/prompts';
import { ExamplesPanel } from '@/modules/examples/components/ExamplesPanel';
import {
  listScenarios,
  localizeScenarioText,
  requireScenario,
} from '@/modules/examples/service';
import {
  buildClaimRewriteSystemPrompt,
  buildExpertSystemPrompt,
  buildSummarizeSystemPrompt,
} from '@/modules/expert/prompts';
import { buildFarmPlanSystemPrompt } from '@/modules/farm/prompts';
import {
  buildFixAdaptSystemPrompt,
  buildFixKeySystemPrompt,
  buildFixPrivacySystemPrompt,
} from '@/modules/fixes/prompts';
import {
  buildGuidePlanSystemPrompt,
  buildGuideRepairSystemPrompt,
  buildGuideWriteSystemPrompt,
} from '@/modules/guides/prompts';
import {
  buildIdentifyMatchSystemPrompt,
  buildIdentifyReadSystemPrompt,
} from '@/modules/identification/prompts';
import { buildManualSearchSystemPrompt } from '@/modules/manual-search/prompts';
import { buildRecordSummarySystemPrompt } from '@/modules/records/prompts';
import {
  UNTRUSTED_CONTENT_RULE,
  languageInstruction,
} from '@/server/ai/prompts';
import { buildJudgeSystemPrompt } from '../../../../scripts/evaluate-judge';

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
}));

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function renderPanel(locale: 'en' | 'ar', context: 'home' | 'category' = 'home'): string {
  const examples = listScenarios().map((scenario) => ({
    key: scenario.id,
    category: scenario.category,
    kind: scenario.kind,
    expectedRiskLevel: scenario.expectedRiskLevel,
    title: localizeScenarioText(scenario.title, locale),
    description: localizeScenarioText(scenario.description, locale),
  }));
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: { examples: locale === 'ar' ? arExamples : enExamples },
      },
      createElement(ExamplesPanel, { examples, locale, context }),
    ),
  );
}

describe('senior examples panel UI', () => {
  it('renders the English panel with all five examples, risk labels and the real-project notice', () => {
    const markup = renderPanel('en');
    expect(markup).toContain('data-testid="examples-panel"');
    expect(markup).toContain('data-testid="examples-not-recording"');
    expect(markup).toContain(enExamples.notRecording);
    expect(markup).toContain(enExamples.sectionTitle);
    expect(markup).toContain(enExamples.tryButton);
    expect(markup).toContain(enExamples.risk.high);
    expect(markup).toContain(enExamples.risk.caution);
    expect(markup).toContain(enExamples.risk.low);
    expect(markup).toContain('dir="auto"');
    for (const scenario of listScenarios()) {
      expect(markup).toContain(`data-testid="example-card-${scenario.id}"`);
      expect(markup).toContain(`data-testid="try-example-${scenario.id}"`);
    }
    expect(markup).toContain(requireScenario('car').title.en);
    expect(markup).not.toContain('examples.sectionTitle');
    expect(markup).not.toContain('examples.risk.high');
  });

  it('renders the Arabic panel with Arabic labels and example text', () => {
    const markup = renderPanel('ar');
    expect(markup).toContain(arExamples.sectionTitle);
    expect(markup).toContain(arExamples.notRecording);
    expect(markup).toContain(arExamples.tryButton);
    expect(markup).toContain(arExamples.risk.high);
    expect(markup).toContain(arExamples.risk.caution);
    expect(markup).toContain(arExamples.risk.low);
    expect(markup).toContain(requireScenario('plumbing').title.ar);
    expect(markup).not.toContain('Try an example');
    expect(markup).not.toContain(enExamples.notRecording);
  });

  it('uses the category wording on category pages and hides empty panels', () => {
    const markup = renderPanel('en', 'category');
    expect(markup).toContain(enExamples.categoryTitle);
    expect(markup).toContain(enExamples.categoryDescription);
    expect(markup).not.toContain(enExamples.sectionDescription);

    const empty = renderToStaticMarkup(
      createElement(
        Provider,
        { locale: 'en', messages: { examples: enExamples } },
        createElement(ExamplesPanel, { examples: [], locale: 'en' }),
      ),
    );
    expect(empty).toBe('');
  });

  it('has matching bilingual example messages for every example and risk level', () => {
    const flat = (value: unknown, prefix = ''): Record<string, string> => {
      if (typeof value === 'string') {
        return { [prefix]: value };
      }
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return {};
      }
      const result: Record<string, string> = {};
      for (const [key, child] of Object.entries(value)) {
        Object.assign(
          result,
          flat(child, prefix ? `${prefix}.${key}` : key),
        );
      }
      return result;
    };
    const enFlat = flat(enExamples);
    const arFlat = flat(arExamples);
    expect(Object.keys(arFlat).sort()).toEqual(Object.keys(enFlat).sort());
    for (const [key, value] of Object.entries(enFlat)) {
      expect(value.trim().length, key).toBeGreaterThan(0);
      expect((arFlat[key] ?? '').trim().length, key).toBeGreaterThan(0);
    }
    const enRiskMap = enExamples.risk as unknown as Record<string, string>;
    const arRiskMap = arExamples.risk as unknown as Record<string, string>;
    for (const level of RISK_LEVELS) {
      const enRisk = enRiskMap[level];
      const arRisk = arRiskMap[level];
      expect(enRisk?.trim().length, level).toBeGreaterThan(0);
      expect(arRisk?.trim().length, level).toBeGreaterThan(0);
    }
    const enLabels = enExamples.examples as unknown as Record<string, unknown>;
    const arLabels = arExamples.examples as unknown as Record<string, unknown>;
    for (const scenario of listScenarios()) {
      expect(enLabels[scenario.id], scenario.id).toBeDefined();
      expect(arLabels[scenario.id], scenario.id).toBeDefined();
    }
  });
});

describe('senior five-industries prompt rules', () => {
  it('includes the shared untrusted-data rule in every changed system prompt without scenario names', () => {
    const prompts: Array<{ name: string; text: string }> = [
      { name: 'claims', text: buildFactExtractSystemPrompt() },
      { name: 'ocr', text: buildDocumentOcrSystemPrompt() },
      { name: 'describe', text: buildDocumentDescribeSystemPrompt() },
      { name: 'translate', text: buildQueryTranslateSystemPrompt('ar') },
      {
        name: 'expert en',
        text: buildExpertSystemPrompt({
          locale: 'en',
          experience: 'beginner',
          units: 'metric',
          country: 'JO',
          city: 'Amman',
          categories: [
            { slug: 'plumbing', name: { en: 'Plumbing', ar: 'السباكة' } },
          ],
          hasLinkedProject: false,
        }),
      },
      {
        name: 'expert ar',
        text: buildExpertSystemPrompt({
          locale: 'ar',
          experience: 'beginner',
          units: 'metric',
          country: 'JO',
          city: 'عمّان',
          categories: [],
          hasLinkedProject: true,
        }),
      },
      {
        name: 'expert rewrite',
        text: buildClaimRewriteSystemPrompt({
          locale: 'en',
          experience: 'beginner',
        }),
      },
      {
        name: 'expert summarize',
        text: buildSummarizeSystemPrompt('ar'),
      },
      { name: 'farm en', text: buildFarmPlanSystemPrompt({ locale: 'en', farmType: 'irrigation' }) },
      { name: 'farm ar', text: buildFarmPlanSystemPrompt({ locale: 'ar', farmType: 'orchard' }) },
      { name: 'fix privacy', text: buildFixPrivacySystemPrompt() },
      { name: 'fix key', text: buildFixKeySystemPrompt() },
      { name: 'fix adapt', text: buildFixAdaptSystemPrompt({ locale: 'ar' }) },
      { name: 'guide plan', text: buildGuidePlanSystemPrompt({ locale: 'en' }) },
      { name: 'guide write', text: buildGuideWriteSystemPrompt({ locale: 'ar' }) },
      { name: 'guide repair', text: buildGuideRepairSystemPrompt({ locale: 'en' }) },
      { name: 'identify read', text: buildIdentifyReadSystemPrompt('ar') },
      { name: 'identify match', text: buildIdentifyMatchSystemPrompt({ locale: 'en' }) },
      { name: 'manual search', text: buildManualSearchSystemPrompt() },
      { name: 'record summary', text: buildRecordSummarySystemPrompt('ar') },
      {
        name: 'assistant',
        text: buildAssistantSystemPrompt({
          locale: 'en',
          experience: 'beginner',
          units: 'metric',
          mode: 'answer',
          riskLevel: 'low',
          failedAttempts: 0,
        }),
      },
      { name: 'judge', text: buildJudgeSystemPrompt('en') },
    ];
    for (const prompt of prompts) {
      expect(prompt.text, prompt.name).toContain(UNTRUSTED_CONTENT_RULE);
      expect(prompt.text, prompt.name).not.toMatch(
        /\b(?:Toyota|Corolla|Bosch|Mafraq|PPR|Series\s*4)\b/i,
      );
    }
  });

  it('keeps the general rules added for the five fields in both languages', () => {
    const plan = buildGuidePlanSystemPrompt({ locale: 'en' });
    const write = buildGuideWriteSystemPrompt({ locale: 'en' });
    for (const prompt of [plan, write]) {
      expect(prompt).toContain('8');
      expect(prompt).toContain('professional_only');
    }
    expect(write).toContain('axle stands');
    expect(write).toContain('wheel chocks');
    expect(write).toContain('bedding-in');

    const assistant = buildAssistantSystemPrompt({
      locale: 'en',
      experience: 'beginner',
      units: 'metric',
      mode: 'answer',
      riskLevel: 'low',
      failedAttempts: 0,
    });
    expect(assistant).toContain('calculated farm design');
    expect(assistant).toContain('irrigation engineer');
    expect(assistant).toContain('axle stands');
    expect(assistant).toContain('wheel chocks');

    const identify = buildIdentifyMatchSystemPrompt({ locale: 'en' });
    expect(identify).toContain('When the user text already clearly names the item');
    expect(identify).toContain('user_said');

    expect(buildFixPrivacySystemPrompt()).toContain('serial numbers');
    expect(buildFixPrivacySystemPrompt()).toContain('measurements');
    expect(buildFixPrivacySystemPrompt()).toContain('notes');
    expect(buildFixAdaptSystemPrompt({ locale: 'en' })).toContain(
      'Never copy personal details',
    );
    expect(buildFarmPlanSystemPrompt({ locale: 'en', farmType: 'irrigation' })).toContain(
      'Never invent well depth, pump size, pipe size',
    );
    expect(buildRecordSummarySystemPrompt('en')).toContain(
      'Do not invent symptoms',
    );
    expect(buildDocumentDescribeSystemPrompt()).toContain(
      'Copy model codes and series names exactly',
    );
    expect(buildFactExtractSystemPrompt()).toContain(
      'ranges, tolerances',
    );
    expect(buildManualSearchSystemPrompt()).toContain(
      'year, series, model code',
    );
    expect(languageInstruction('ar')).toContain('not a word-for-word translation');
  });
});
