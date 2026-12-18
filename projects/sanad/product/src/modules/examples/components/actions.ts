'use server';

import type { LocaleCode } from '@/db/schema';
import { requireUser } from '@/server/auth';
import { startExample } from '../service';

export async function startExampleAction(
  key: string,
  locale?: LocaleCode,
): Promise<{ projectId: string }> {
  const user = await requireUser();
  const project = await startExample(user.id, key, {
    ...(locale === 'ar' || locale === 'en' ? { locale } : {}),
  });
  return { projectId: project.id };
}
