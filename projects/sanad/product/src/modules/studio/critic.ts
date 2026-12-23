import 'server-only';
import type { Ai } from '@/server/ai';
import {
  buildCriticSystemPrompt,
  buildCriticUserPrompt,
} from '@/modules/academy/critic-prompts';
import { criticResultSchema, type CriticFinding } from '@/modules/academy/critic-types';
import { filterCriticFindings, normalizeFindings } from '@/modules/academy/critic-text';
import type { LessonContent } from '@/modules/academy/types';
import { STUDIO_CRITIC_PURPOSE } from './types';

export async function runStudioCritic(input: {
  ai: Pick<Ai, 'generate'>;
  pieceId: string;
  title: string;
  level: number;
  content: { en: LessonContent; ar: LessonContent };
  userId?: string | null;
}): Promise<CriticFinding[]> {
  const raw = await input.ai.generate(
    {
      userId: input.userId ?? null,
      purpose: STUDIO_CRITIC_PURPOSE,
    },
    {
      schema: criticResultSchema,
      system: buildCriticSystemPrompt('en'),
      parts: [
        {
          kind: 'text',
          text: buildCriticUserPrompt({
            slug: input.pieceId,
            locale: 'en',
            level: input.level,
            title: input.title,
            content: input.content,
          }),
        },
      ],
      tier: 'main',
      maxOutputTokens: 8192,
    },
  );
  const normalized = normalizeFindings(raw);
  return filterCriticFindings(normalized, input.content);
}
