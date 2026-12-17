import 'server-only';
import type { LocaleCode, LocalizedText } from '@/db/schema';
import { buildSharedSystemPrompt } from '@/server/ai/prompts';

export type ClassifyCategoryOption = {
  slug: string;
  name: LocalizedText;
};

export function buildClassifySystemPrompt(opts: {
  locale: LocaleCode;
  categories: readonly ClassifyCategoryOption[];
}): string {
  const list = opts.categories
    .map((category) => `- ${category.slug}: ${category.name.en} / ${category.name.ar}`)
    .join('\n');

  return buildSharedSystemPrompt({
    locale: opts.locale,
    extra: [
      'You classify a practical project description into one field of work.',
      `The category slug must be chosen only from this list:\n${list}`,
      'Also choose the project kind (repair, build, install, maintain, grow, create) and write a short, clear project title in the requested language, at most 60 characters.',
      'Report a confidence between 0 and 1. If the description is too vague, still pick the closest field and lower the confidence.',
      'Return JSON matching the schema.',
    ],
  });
}

export function buildClassifyUserPrompt(goal: string): string {
  return `Project description:\n${goal}`;
}
