import 'server-only';
import { and, eq, or, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { lessonContents } from '@/db/schema';
import type { LessonContent } from './types';

/**
 * All upload ids referenced by a lesson's image blocks, step pictures and
 * video blocks, without duplicates and in reading order.
 */
export function collectLessonUploadIds(content: LessonContent): string[] {
  const ids: string[] = [];
  const add = (value: unknown): void => {
    if (typeof value === 'string' && value.trim().length > 0 && !ids.includes(value)) {
      ids.push(value);
    }
  };

  const blocks: unknown = content?.blocks;
  if (!Array.isArray(blocks)) {
    return ids;
  }

  for (const rawBlock of blocks) {
    if (!rawBlock || typeof rawBlock !== 'object') {
      continue;
    }
    const block = rawBlock as {
      type?: unknown;
      uploadId?: unknown;
      picture?: { uploadId?: unknown };
      pictures?: unknown;
    };
    if (block.type === 'video') {
      add(block.uploadId);
    } else if (block.type === 'image') {
      add(block.picture?.uploadId);
    } else if (block.type === 'steps' || block.type === 'order') {
      if (!Array.isArray(block.pictures)) {
        continue;
      }
      for (const rawPicture of block.pictures) {
        if (!rawPicture || typeof rawPicture !== 'object') {
          continue;
        }
        add((rawPicture as { picture?: { uploadId?: unknown } }).picture?.uploadId);
      }
    }
  }

  return ids;
}

/**
 * True when the upload id appears in an image block, step picture or video
 * block of at least one published lesson_contents row. Uses one query.
 */
export async function isLessonMediaUpload(
  db: Db,
  uploadId: string,
): Promise<boolean> {
  if (typeof uploadId !== 'string' || uploadId.trim().length === 0) {
    return false;
  }

  const videoContainment = JSON.stringify({
    blocks: [{ type: 'video', uploadId }],
  });
  const imageContainment = JSON.stringify({
    blocks: [{ type: 'image', picture: { uploadId } }],
  });
  const stepContainment = JSON.stringify({
    blocks: [{ type: 'steps', pictures: [{ picture: { uploadId } }] }],
  });
  const orderContainment = JSON.stringify({
    blocks: [{ type: 'order', pictures: [{ picture: { uploadId } }] }],
  });

  const [row] = await db
    .select({ id: lessonContents.id })
    .from(lessonContents)
    .where(
      and(
        eq(lessonContents.status, 'published'),
        or(
          sql`${lessonContents.content} @> ${videoContainment}::jsonb`,
          sql`${lessonContents.content} @> ${imageContainment}::jsonb`,
          sql`${lessonContents.content} @> ${stepContainment}::jsonb`,
          sql`${lessonContents.content} @> ${orderContainment}::jsonb`,
        ),
      ),
    )
    .limit(1);

  return Boolean(row);
}
