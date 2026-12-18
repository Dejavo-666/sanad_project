import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { setFixJobDepsForTests } from '@/modules/fixes/capture';
import { registerFixLibrary } from '@/modules/fixes/register';
import {
  guideReadyListeners,
  guideReuseProviders,
  saveGuideVersion,
} from '@/modules/guides/service';
import { completionListeners } from '@/modules/records/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  confirmProduct,
  fixtureContent,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from '../senior/29-fix-library/helpers';

describe('fix library removes quoted spans without cutting other words', () => {
  let savedEnv: SavedEnv;
  let db: Db;

  beforeEach(async () => {
    savedEnv = saveEnv();
    setupTestEnv();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    guideReuseProviders.length = 0;
    guideReadyListeners.length = 0;
    completionListeners.length = 0;
    setFixJobDepsForTests(null);
    db = await createTestDb();
    setFixJobDepsForTests({ db });
    registerFixLibrary();
  });

  afterEach(() => {
    guideReuseProviders.length = 0;
    guideReadyListeners.length = 0;
    completionListeners.length = 0;
    setFixJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  async function captureGoal(quote: string, goal: string): Promise<string> {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Helper label',
      value: '7',
      unit: '',
      quote,
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = goal;
    await saveGuideVersion(projectId, content, 'test', { db });
    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    return (rows[0]?.content as unknown as { overview: { goal: string } })
      .overview.goal;
  }

  it('removes a short quote but keeps a longer word that holds it', async () => {
    const goal = await captureGoal('ali', 'Ask ali to check the quality of the seal.');
    expect(goal).toContain('quality');
    expect(goal).not.toMatch(/\bali\b/i);
  });

  it('removes a four-letter quote but keeps a longer word that starts with it', async () => {
    const goal = await captureGoal('seal', 'Use sealant on the seal.');
    expect(goal).toContain('sealant');
    expect(goal).not.toMatch(/\bseal\b/i);
  });

  it('removes a two-word quote written with extra spaces or a line break', async () => {
    const spaced = await captureGoal('Ali Hassan', 'Call Ali  Hassan before you start.');
    expect(spaced).not.toMatch(/hassan/i);
    expect(spaced).toContain('Call');
  });

  it('removes a quote across a line break', async () => {
    const broken = await captureGoal('Ali Hassan', 'Call Ali\nHassan before you start.');
    expect(broken).not.toMatch(/hassan/i);
  });

  it('removes an Arabic name joined to و and keeps a longer word that holds it', async () => {
    const goal = await captureGoal('علي', 'وعلي سيتحقق من الختم، والعليا نظيفة.');
    expect(goal).not.toMatch(/(?:^|[^\p{L}])و?علي(?![\p{L}])/u);
    expect(goal).toContain('والعليا');
  });
});
