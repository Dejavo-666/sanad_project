'use client';

import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { RichText } from '@/components/ui';
import type { LocaleCode, UnitsSystem } from '@/db/schema';
import { FactChip } from '@/modules/claims/components/FactChip';
import type { FactView } from '@/modules/claims/types';
import { hasResolvableToken, resolveTokens } from '../tokens';

export type GuideLocaleContextValue = {
  locale: LocaleCode | null;
  units?: UnitsSystem;
};

const GuideLocaleContext = createContext<GuideLocaleContextValue>({
  locale: null,
});

export function GuideLocaleProvider({
  locale,
  units,
  children,
}: GuideLocaleContextValue & { children: ReactNode }) {
  return (
    <GuideLocaleContext.Provider value={{ locale, units }}>
      {children}
    </GuideLocaleContext.Provider>
  );
}

export type GuideTextProps = {
  text: string;
  facts: readonly FactView[];
  locale?: LocaleCode;
  guideLocale?: LocaleCode | null;
  units?: UnitsSystem;
  className?: string;
  style?: CSSProperties;
};

function fallbackFactView(
  factId: string,
  fact: {
    name: string;
    value: string | number;
    unit?: string | null;
    trust?: FactView['trust'] | null;
    verified?: boolean;
    quote?: string;
    documentId?: string | null;
    page?: number | null;
    documentTitle?: string | null;
  },
): FactView {
  return {
    id: factId,
    projectId: '',
    documentId: fact.documentId ?? null,
    page: fact.page ?? null,
    name: fact.name,
    value: String(fact.value ?? ''),
    unit: fact.unit ?? '',
    quote: fact.quote ?? '',
    trust: fact.trust ?? 'general_ai',
    verified: fact.verified ?? false,
    createdAt: '',
    updatedAt: '',
    documentTitle: fact.documentTitle ?? null,
    documentUrl: null,
    conflict: false,
    conflictWith: [],
    conflictValues: [],
  };
}

export function GuideText({
  text,
  facts,
  locale,
  guideLocale,
  units,
  className,
  style,
}: GuideTextProps) {
  const tClaims = useTranslations('claims');
  const context = useContext(GuideLocaleContext);
  const effectiveGuideLocale =
    guideLocale ?? context.locale ?? locale ?? undefined;
  const effectiveUnits = units ?? context.units;
  if (!text) {
    return null;
  }
  const byId = new Map(facts.map((fact) => [fact.id, fact]));
  const parts = resolveTokens(text, facts);
  if (parts.length === 0) {
    return null;
  }

  return (
    <div
      className={className}
      style={style}
      lang={effectiveGuideLocale}
      dir="auto"
    >
      {parts.map((part, index) => {
        if (part.type === 'text') {
          return (
            <RichText
              key={`text-${index}`}
              text={part.text}
              style={{ fontSize: 'inherit', lineHeight: 'inherit' }}
              className="space-y-1"
            />
          );
        }
        if (part.type === 'fact') {
          const liveFact =
            byId.get(part.factId) ?? fallbackFactView(part.factId, part.fact);
          return (
            <div key={`fact-${part.factId}-${index}`} className="my-2">
              <FactChip
                fact={liveFact}
                locale={locale}
                guideLocale={effectiveGuideLocale}
                units={effectiveUnits}
              />
            </div>
          );
        }
        return (
          <span
            key={`check-${index}`}
            data-testid="check-marker"
            title={tClaims('checkManualExplain')}
            className="mx-1 inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning-soft px-2 py-0.5 align-middle text-xs font-semibold text-warning"
          >
            <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{tClaims('checkManual')}</span>
          </span>
        );
      })}
    </div>
  );
}

/**
 * Renders guide text. Fields without fact or check tokens stay as plain text
 * so the usual layout is unchanged. Fields that contain those tokens go through
 * GuideText, resolveTokens and RichText.
 */
export function GuideField({
  text,
  facts,
  locale,
  guideLocale,
  units,
  className,
  style,
  as = 'div',
}: GuideTextProps & { as?: 'div' | 'span' | 'p' }) {
  const context = useContext(GuideLocaleContext);
  const effectiveGuideLocale =
    guideLocale ?? context.locale ?? locale ?? undefined;
  const effectiveUnits = units ?? context.units;
  if (!text) {
    return null;
  }
  if (hasResolvableToken(text)) {
    return (
      <GuideText
        text={text}
        facts={facts}
        locale={locale}
        guideLocale={effectiveGuideLocale}
        units={effectiveUnits}
        className={className}
        style={style}
      />
    );
  }
  const Tag = as;
  return (
    <Tag
      className={className}
      style={style}
      lang={effectiveGuideLocale}
      dir="auto"
    >
      {text}
    </Tag>
  );
}
