'use client';

import type { LocaleCode } from '@/db/schema';
import type { FactView } from '@/modules/claims/types';
import { GuideText } from '@/modules/guides/components/GuideText';
import { flattenTokens } from '@/modules/guides/tokens';

export function AssistantSafeText({
  text,
  facts,
  locale,
  className,
}: {
  text: string | null | undefined;
  facts: readonly FactView[];
  locale: LocaleCode;
  className?: string;
}) {
  if (!text || text.trim().length === 0) {
    return null;
  }
  return (
    <div dir="auto" className={className}>
      <GuideText text={text} facts={facts} locale={locale} />
    </div>
  );
}

export function assistantSpokenText(
  parts: readonly (string | null | undefined)[],
  facts: readonly FactView[],
  checkPhrase: string,
): string {
  return parts
    .filter(
      (part): part is string =>
        typeof part === 'string' && part.trim().length > 0,
    )
    .map((part) => flattenTokens(part, facts, checkPhrase))
    .join('\n\n')
    .trim();
}
