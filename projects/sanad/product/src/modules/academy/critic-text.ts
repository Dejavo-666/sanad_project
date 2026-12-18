import { normalizeForComparison } from '@/modules/claims/numbers';
import type {
  CriticFinding,
  CriticQuizAnswer,
  CriticQuizResultParsed,
  CriticResultParsed,
} from './critic-types';

/**
 * Use the claim scanner's normalisation so critic quote matching and fact/claim
 * verification cannot drift apart: NFKC look-alikes, Arabic-Indic and Persian
 * digits, Arabic letter forms, decimal comma, quotes and primes, hidden marks,
 * harakat, tatweel, doubled spaces and line-end hyphenation.
 */
export function normalizeCriticText(input: string): string {
  return normalizeForComparison(input);
}

export function collectStringsForQuote(value: unknown, output: string[] = []): string[] {
  if (typeof value === 'string') {
    output.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStringsForQuote(item, output);
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value as Record<string, unknown>)) {
      collectStringsForQuote(item, output);
    }
  }
  return output;
}

export function quoteExistsInLesson(quote: string, lesson: unknown): boolean {
  const needle = normalizeCriticText(quote);
  if (!needle) return false;
  // Check each lesson string on its own so a quote cannot match by joining the
  // end of one field to the start of the next.
  return collectStringsForQuote(lesson).some((text) =>
    normalizeCriticText(text).includes(needle),
  );
}

export function filterCriticFindings(
  findings: readonly CriticFinding[],
  lesson: unknown,
): CriticFinding[] {
  return findings.filter((finding) => quoteExistsInLesson(finding.quote, lesson));
}

export function normalizeFindings(
  parsed: CriticResultParsed,
): CriticFinding[] {
  const out: CriticFinding[] = [];
  for (const item of parsed.findings) {
    const explanation = (item.explanation ?? item.message ?? item.note ?? '').trim();
    if (!explanation) continue;
    out.push({
      category: item.category,
      severity: item.severity,
      quote: item.quote.trim(),
      explanation,
      ...(item.suggestion && item.suggestion.trim().length > 0
        ? { suggestion: item.suggestion.trim() }
        : {}),
    });
  }
  return out;
}

export function normalizeQuizAnswers(
  parsed: CriticQuizResultParsed,
): CriticQuizAnswer[] {
  const out: CriticQuizAnswer[] = [];
  for (const item of parsed.answers) {
    const questionId = item.questionId ?? item.id;
    const selectedIndex = item.selectedIndex ?? item.selected ?? item.answer;
    if (!questionId || selectedIndex === undefined) continue;
    out.push({ questionId, selectedIndex });
  }
  return out;
}
