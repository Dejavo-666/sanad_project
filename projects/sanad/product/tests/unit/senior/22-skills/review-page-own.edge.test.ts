import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import {
  restoreEnv,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
  type SeededUser,
} from './helpers';

// Review item 1 (page): /review?submission=<own id> is not found for the
// reviewer who submitted it, and their own work is not in their queue.
const state = vi.hoisted(() => ({
  db: null as unknown,
  viewer: null as unknown,
}));

function fakeTranslator(namespace?: string) {
  return (key: string, values?: Record<string, string | number>): string => {
    let text = namespace ? `${namespace}.${key}` : key;
    if (values) {
      for (const [name, value] of Object.entries(values)) {
        text = text.split(`{${name}}`).join(String(value));
      }
    }
    return text;
  };
}

vi.mock('next-intl', () => ({
  hasLocale: (locales: readonly string[], locale: string) =>
    locales.includes(locale),
  useLocale: () => 'en',
  useTranslations: (namespace?: string) => fakeTranslator(namespace),
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace?: string) => fakeTranslator(namespace),
  setRequestLocale: () => undefined,
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

vi.mock('@/i18n/routing', () => ({
  routing: { locales: ['en', 'ar'], defaultLocale: 'en' },
}));

vi.mock('@/i18n/navigation', async () => {
  const { createElement: mockCreateElement } = await import('react');
  return {
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
      return mockCreateElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
  };
});

// The detail is an async server component; a stub shows which item was opened.
vi.mock('@/modules/skills/components/ReviewDetail', async () => {
  const { createElement: mockCreateElement } = await import('react');
  return {
    ReviewDetail: (props: { submission: { id: string } }) =>
      mockCreateElement('section', {
        'data-testid': 'review-detail',
        'data-submission': props.submission.id,
      }),
  };
});

vi.mock('@/server/auth', () => ({
  requirePageUser: async () => state.viewer,
}));

vi.mock('@/modules/skills/service', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/modules/skills/service')>();
  const options = () => ({ db: state.db as Db });
  return {
    ...real,
    listReviewQueue: (viewerId?: string) =>
      real.listReviewQueue(viewerId ?? null, options()),
    listReviewHistory: (viewerId?: string) =>
      real.listReviewHistory(viewerId ?? null, options()),
    getReviewSubmissionForReviewer: (viewerId: string, id: string) =>
      real.getReviewSubmissionForReviewer(viewerId, id, options()),
  };
});

import ReviewPage from '@/app/[locale]/(app)/review/page';
import { submitPractical } from '@/modules/skills/service';

describe('review page and the reviewer’s own submission', () => {
  let db: Db;
  let saved: SavedEnv;
  const taskId = tasksForField('automotive')[0]!.id;
  const notes =
    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
    state.db = db;
  });

  afterAll(() => {
    restoreEnv(saved);
  });

  async function submitAs(learner: SeededUser): Promise<string> {
    const submission = await submitPractical(
      learner.id,
      taskId,
      {
        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
        notes,
        ownWorkConfirmed: true,
      },
      { db },
    );
    return submission.id;
  }

  function viewerOf(user: SeededUser) {
    return { id: user.id, role: user.role, locale: user.locale };
  }

  it('calls notFound() for ?submission=<own id> and leaves own work out of the queue', async () => {
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const ownId = await submitAs(reviewer);
    state.viewer = viewerOf(reviewer);

    await expect(
      ReviewPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({ submission: ownId }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    // With only their own work waiting, the queue is empty for them and no
    // detail (pre-check, decision form) is shown.
    const html = renderToStaticMarkup(
      await ReviewPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({}),
      }),
    );
    expect(html).toContain('skills.review.queueEmpty');
    expect(html).not.toContain(ownId);
    expect(html).not.toContain('data-testid="review-detail"');
  });

  it('still lists and opens another learner’s work', async () => {
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const learner = await seedSkillsUser(db, { name: 'Omar Haddad' });
    const otherId = await submitAs(learner);
    state.viewer = viewerOf(reviewer);

    const html = renderToStaticMarkup(
      await ReviewPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({ submission: otherId }),
      }),
    );
    expect(html).toContain(`/review?submission=${encodeURIComponent(otherId)}`);
    expect(html).toContain(`data-submission="${otherId}"`);
  });
});
