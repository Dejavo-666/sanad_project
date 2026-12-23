import 'server-only';
import { z } from 'zod';
import {
  lessonContentSchema,
  lessonExerciseSchema,
  quizQuestionSchema,
  rawBlockSchema,
  type Block,
  type LessonContent,
  type Picture,
} from '@/modules/academy/types';

// A video block needs an uploaded file, so the AI is never offered one.
const aiBlockSchema = z.discriminatedUnion(
  'type',
  rawBlockSchema.options.filter(
    (option) => option.shape.type.value !== 'video',
  ) as unknown as typeof rawBlockSchema.options,
);

/**
 * What the AI is asked to return. `lessonContentSchema` cannot be sent to the
 * AI: its blocks contain a transform, and a transform has no JSON Schema. This
 * is the same shape without it; `toLessonContent` then applies the real one.
 */
export const studioLessonAiSchema = z
  .object({
    minutes: z.number().int().min(1).max(180),
    recap: z.string(),
    objectiveBlocks: z.array(z.number().int().min(0)),
    intro: z.string().trim().min(1),
    blocks: z.array(aiBlockSchema).min(1),
    keyPoints: z.array(z.string().trim().min(1)).min(1),
    exercise: lessonExerciseSchema,
    quiz: z.array(quizQuestionSchema).max(6),
  })
  .strict();

export type StudioLessonAi = z.infer<typeof studioLessonAiSchema>;

export const studioPairAiSchema = z
  .object({ en: studioLessonAiSchema, ar: studioLessonAiSchema })
  .strict();

/** The AI only describes pictures; it can never point at a stored file. */
function withoutFile(picture: Picture): Picture {
  return { brief: picture.brief, alt: picture.alt };
}

function cleanBlock(block: Block): Block {
  if (block.type === 'image') {
    return { ...block, picture: withoutFile(block.picture) };
  }
  if ((block.type === 'steps' || block.type === 'order') && block.pictures) {
    return {
      ...block,
      pictures: block.pictures.map((item) => ({
        step: item.step,
        picture: withoutFile(item.picture),
      })),
    };
  }
  return block;
}

export function toLessonContent(raw: StudioLessonAi): LessonContent {
  return lessonContentSchema.parse({ ...raw, blocks: raw.blocks.map(cleanBlock) });
}
