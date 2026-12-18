import 'server-only';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import { createProject } from '@/modules/projects/service';
import type { ProjectDetailView } from '@/modules/projects/types';
import { log } from '@/server/log';
import { getExampleScenario, listExampleCards } from './scenarios';
import { isExampleKey, type ExampleCardView } from './types';

export type ExamplesServiceOptions = { db?: Db };

export type StartExampleResult = {
  project: ProjectDetailView;
  exampleKey: string;
};

/**
 * Example cards for the home page (all five) or one top-level category page.
 * Example text is fixed content we wrote ourselves, so nothing here reaches AI.
 */
export function listExamples(
  locale: 'en' | 'ar',
  categorySlug?: string,
): ExampleCardView[] {
  return listExampleCards(locale, categorySlug);
}

/**
 * Starts a real project for the signed-in user from one example scenario,
 * with the example's description filled in as the project goal. Nothing is
 * pre-recorded: identification, safety and the guide run as for any project,
 * and the user still confirms the product themselves.
 */
export async function startExample(
  userId: string,
  key: string,
  locale: 'en' | 'ar' = 'en',
  opts: ExamplesServiceOptions = {},
): Promise<StartExampleResult> {
  if (!isExampleKey(key)) {
    throw new AppError('not_found', 404, { detail: 'unknown_example' });
  }
  const scenario = getExampleScenario(key);
  const project = await createProject(
    userId,
    {
      goal: scenario.description[locale],
      kind: scenario.kind,
      categorySlug: scenario.categorySlug,
      title: scenario.title[locale],
    },
    { db: opts.db },
  );
  log.info('examples.started', {
    userId,
    projectId: project.id,
    example: key,
    locale,
  });
  return { project, exampleKey: key };
}
