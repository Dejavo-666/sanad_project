import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import { listTopCategories } from '@/modules/categories/service';
import { listHomePosts, listFeed } from '@/modules/community/service';
import { listEvents, getProject, listProjects } from '@/modules/projects/service';
import { listDueMaintenanceReminders } from '@/modules/records/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import { getSkillProfile } from '@/modules/skills/service';
import { listRecommendedLessons } from '@/modules/academy/service';
import { listPublishedPiecesForCategory } from '@/modules/studio/reader';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { seedPerformanceData } from '../../scripts/performance-data';

function makeCountingDb(db: Db): {
  db: Db;
  reset: () => void;
  count: () => number;
} {
  let queries = 0;
  const wrapped = new Proxy(db, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value !== 'function') {
        return value;
      }
      if (prop === 'select' || prop === 'execute') {
        return (...args: unknown[]) => {
          queries += 1;
          return (value as (...a: unknown[]) => unknown).apply(target, args);
        };
      }
      return (value as (...a: unknown[]) => unknown).bind(target);
    },
  });
  return {
    db: wrapped,
    reset: () => {
      queries = 0;
    },
    count: () => queries,
  };
}

type Counts = Record<string, number>;

async function measureAll(
  originalDb: Db,
  userId: string,
  projectId: string,
): Promise<Counts> {
  const counting = makeCountingDb(originalDb);
  const db = counting.db;
  const counts: Counts = {};

  const measure = async (name: string, run: () => Promise<unknown>) => {
    counting.reset();
    await run();
    counts[name] = counting.count();
  };

  await measure('home', async () => {
    const profile = await getSkillProfile(userId, db);
    await Promise.all([
      listTopCategories(db),
      listProjects(userId, {}, { db }),
      listProjects(userId, { status: 'active' }, { db }),
      listProjects(userId, { status: 'ready' }, { db }),
      listProjects(userId, { status: 'paused' }, { db }),
      listRecommendedLessons(
        { id: userId, profile: { interests: ['appliances'] } },
        3,
        db,
      ),
      listHomePosts(userId, 3, { db }),
      Promise.resolve(profile),
    ]);
  });

  await measure('projects', async () => {
    await Promise.all([
      listTopCategories(db),
      listProjects(userId, {}, { db }),
      listDueMaintenanceReminders(userId, { db }),
    ]);
  });

  await measure('project', async () => {
    await Promise.all([
      getProject(userId, projectId, { db }),
      listEvents(userId, projectId, { db }),
      listTopCategories(db),
      getConfirmedProduct(userId, projectId, { db }),
    ]);
  });

  await measure('contentList', async () => {
    await listPublishedPiecesForCategory('appliances', 50, { db });
    await listTopCategories(db);
  });

  await measure('communityFeed', async () => {
    await listFeed(userId, {}, { db });
    await listHomePosts(userId, 3, { db });
  });

  return counts;
}

describe('list pages use a fixed number of queries', () => {
  let db: Db;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-performance-query-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    resetEnvForTests();
    clearJobsRegistryForTests();
    db = await createTestDb();
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    resetEnvForTests();
  });

  it('home, projects, project, content list and community feed do not grow from 10 to 300 rows', async () => {
    const small = await seedPerformanceData(db, {
      projects: 10,
      passages: 50,
      posts: 10,
      photos: 10,
      documents: 1,
    });
    const large = await seedPerformanceData(db, {
      projects: 300,
      passages: 5000,
      posts: 200,
      photos: 300,
    });

    expect(small.projects).toBe(10);
    expect(large.projects).toBe(300);
    expect(large.passages).toBe(5000);
    expect(large.posts).toBe(200);

    const smallCounts = await measureAll(db, small.userId, small.projectId);
    const largeCounts = await measureAll(db, large.userId, large.projectId);

    for (const key of Object.keys(smallCounts)) {
      expect(largeCounts[key], `${key} changed query count`).toBe(
        smallCounts[key],
      );
    }
  }, 120_000);
});
