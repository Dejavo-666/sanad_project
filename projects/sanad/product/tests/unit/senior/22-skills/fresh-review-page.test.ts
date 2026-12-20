import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '@/lib/errors';
import type {
  ReviewSubmissionView,
  SkillsPrecheck,
} from '@/modules/skills/types';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  user: {
    id: 'reviewer-1',
    role: 'reviewer' as 'user' | 'reviewer' | 'admin',
  },
  queue: [] as ReviewSubmissionView[],
  history: [] as ReviewSubmissionView[],
  submissions: [] as ReviewSubmissionView[],
  detailCalls: [] as string[],
  queueCalls: 0,
  historyCalls: 0,
  detailError: null as unknown,
}));

vi.mock('next-intl', async () => {
  const fsModule = await import('node:fs');
  const pathModule = await import('node:path');
  const readMessages = (): Record<string, unknown> =>
    JSON.parse(
      fsModule.readFileSync(
        pathModule.join(process.cwd(), 'messages', state.locale, 'skills.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
  return {
    hasLocale: (locales: readonly string[], locale: string) =>
      locales.includes(locale),
    useTranslations: (namespace?: string) => {
      const data = readMessages();
      let root: unknown = data;
      if (namespace) {
        const prefix = namespace.startsWith('skills.')
          ? namespace.slice('skills.'.length)
          : namespace === 'skills'
            ? ''
            : namespace;
        for (const part of prefix.split('.').filter(Boolean)) {
          root =
            typeof root === 'object' && root !== null
              ? (root as Record<string, unknown>)[part]
              : undefined;
        }
      }
      return (key: string, values?: Record<string, string | number>): string => {
        let current: unknown = root;
        for (const part of key.split('.')) {
          current =
            typeof current === 'object' && current !== null
              ? (current as Record<string, unknown>)[part]
              : undefined;
        }
        let text = typeof current === 'string' ? current : key;
        if (values) {
          for (const [name, value] of Object.entries(values)) {
            text = text.replaceAll(`{${name}}`, String(value));
          }
        }
        return text;
      };
    },
    useLocale: () => state.locale,
  };
});

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace?: string) => {
    const fsModule = await import('node:fs');
    const pathModule = await import('node:path');
    const data = JSON.parse(
      fsModule.readFileSync(
        pathModule.join(process.cwd(), 'messages', state.locale, 'skills.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
    let root: unknown = data;
    if (namespace && namespace !== 'skills') {
      root = data;
      const prefix = namespace.startsWith('skills.')
        ? namespace.slice('skills.'.length)
        : namespace;
      for (const part of prefix.split('.')) {
        root =
          typeof root === 'object' && root !== null
            ? (root as Record<string, unknown>)[part]
            : undefined;
      }
    }
    return (key: string, values?: Record<string, string | number>): string => {
      let current: unknown = root;
      for (const part of key.split('.')) {
        current =
          typeof current === 'object' && current !== null
            ? (current as Record<string, unknown>)[part]
            : undefined;
      }
      let text = typeof current === 'string' ? current : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.replaceAll(`{${name}}`, String(value));
        }
      }
      return text;
    };
  },
  setRequestLocale: () => undefined,
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

vi.mock('@/server/auth', () => ({
  requirePageUser: async () => state.user,
}));

vi.mock('@/modules/skills/service', () => ({
  listReviewQueue: async () => {
    state.queueCalls += 1;
    return state.queue;
  },
  listReviewHistory: async () => {
    state.historyCalls += 1;
    return state.history;
  },
  getReviewSubmission: async (id: string) => findReviewFixture(id),
  getReviewSubmissionForReviewer: async (_viewerId: string, id: string) =>
    findReviewFixture(id),
}));

function findReviewFixture(id: string) {
  state.detailCalls.push(id);
  if (state.detailError) throw state.detailError;
  const found = state.submissions.find((entry) => entry.id === id);
  if (!found) throw new Error(`Missing review fixture for ${id}.`);
  return found;
}

vi.mock('@/modules/skills/components/ReviewDetail', async () => {
  const ReactModule = await import('react');
  return {
    ReviewDetail: ({
      submission,
      locale,
    }: {
      submission: ReviewSubmissionView;
      locale: 'en' | 'ar';
    }) =>
      ReactModule.createElement(
        'section',
        {
          'data-testid': 'review-detail',
          'data-submission-id': submission.id,
          'data-submission-status': submission.status,
          'data-has-precheck': submission.precheck ? 'yes' : 'no',
          'data-locale': locale,
        },
        ReactModule.createElement('p', null, submission.taskTitle[locale]),
      ),
  };
});

vi.mock('@/i18n/navigation', async () => {
  const ReactModule = await import('react');
  return {
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, ...rest } = props;
      return ReactModule.createElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    usePathname: () => '/',
  };
});

import ReviewPage from '@/app/[locale]/(app)/review/page';

const EN_TITLE =
  'Photograph a tyre sidewall and record its size and date codes';
const AR_TITLE =
  'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع';

const PRECHECK: SkillsPrecheck = {
  summary:
    'Size 205/55 R16 91V readable; DOT date 2319 readable; wide photo shows the front-left wheel of the parked car.',
  visibleEvidence: [
    'The close-up shows the sidewall with size 205/55 R16 91V readable.',
    'The wide photo shows the front-left wheel on the parked car.',
  ],
  markingPoints: [
    {
      index: 0,
      visible: true,
      note: 'The size 205/55 R16 91V and DOT date 2319 are sharp enough to read.',
    },
  ],
  doubts: [
    'Check that the written explanation of load index 91 and speed rating V is the learner own words.',
  ],
  hazards: [],
};

function submissionView(
  overrides: Partial<ReviewSubmissionView> = {},
): ReviewSubmissionView {
  const at = '2026-04-01T08:00:00.000Z';
  return {
    id: 'submission-1',
    taskId: 'auto-l1-basics-tyre-sidewall-record',
    taskTitle: { en: EN_TITLE, ar: AR_TITLE },
    taskDescription: {
      en: 'Read the tyre size and date code from your own parked car.',
      ar: 'اقرأ مقاس الإطار ورمز التاريخ من سيارتك المتوقفة.',
    },
    markingList: {
      en: [
        'The tyre size is readable as width, aspect ratio, rim diameter and load/speed markings.',
        'The last four DOT digits are readable and explained as the week and year.',
      ],
      ar: [
        'يظهر مقاس الإطار بالعرض والنسبة والجنط ومؤشري الحمل والسرعة.',
        'تظهر أرقام DOT الأربعة الأخيرة ويُشرح أنها الأسبوع والسنة.',
      ],
    },
    status: 'submitted',
    locale: 'en',
    learnerName: 'Layla Mansour',
    notes:
      'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date code 2319.',
    uploadIds: [],
    uploads: [],
    projectId: null,
    projectTitle: null,
    feedback: null,
    precheck: null,
    ownWorkConfirmedAt: at,
    decidedAt: null,
    createdAt: at,
    updatedAt: at,
    decisions: [],
    ...overrides,
  };
}

describe('senior fresh review page access and content', () => {
  it('shows not found to users without the reviewer role before loading any queue', async () => {
    state.locale = 'en';
    state.user = { id: 'learner-1', role: 'user' };
    state.queue = [];
    state.history = [];
    state.submissions = [];
    state.queueCalls = 0;
    state.historyCalls = 0;
    state.detailCalls = [];
    state.detailError = null;
    await expect(
      ReviewPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({}),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.queueCalls).toBe(0);
    expect(state.historyCalls).toBe(0);
    expect(state.detailCalls).toEqual([]);
  });

  it('lets an admin see the oldest waiting submission first with its pre-check and marking list', async () => {
    state.locale = 'en';
    state.user = { id: 'admin-1', role: 'admin' };
    state.detailError = null;
    const oldest = submissionView({
      id: 'submission-older',
      learnerName: 'Layla Mansour',
      precheck: PRECHECK,
      uploadIds: ['upload-1'],
      uploads: [
        {
          id: 'upload-1',
          kind: 'image',
          mime: 'image/jpeg',
          originalName: 'sidewall-close.jpg',
          url: '/api/uploads/upload-1',
          thumbUrl: '/api/uploads/upload-1/thumb',
          width: 1200,
          height: 800,
          durationS: null,
        },
      ],
      createdAt: '2026-04-01T08:00:00.000Z',
    });
    const newer = submissionView({
      id: 'submission-newer',
      taskTitle: {
        en: 'Measure and photograph tyre tread on all four wheels',
        ar: 'قس و صوّر مداس الإطارات في العجلات الأربع',
      },
      learnerName: 'Omar Haddad',
      createdAt: '2026-04-01T09:00:00.000Z',
    });
    const returned = submissionView({
      id: 'submission-history',
      status: 'returned',
      feedback:
        'The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read.',
      decidedAt: '2026-04-01T10:00:00.000Z',
    });
    state.queue = [oldest, newer];
    state.history = [returned];
    state.submissions = [oldest, newer, returned];
    state.detailCalls = [];
    const element = await ReviewPage({
      params: Promise.resolve({ locale: 'en' }),
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(element);
    expect(state.detailCalls).toEqual(['submission-older']);
    expect(html).toContain('data-testid="review-page"');
    expect(html).toContain('data-testid="review-queue-item-0"');
    expect(html).toContain('data-testid="review-queue-item-1"');
    expect(html.indexOf('data-testid="review-queue-item-0"')).toBeLessThan(
      html.indexOf('data-testid="review-queue-item-1"'),
    );
    expect(html).toContain(EN_TITLE);
    expect(html).toContain('Measure and photograph tyre tread on all four wheels');
    expect(html).toContain('data-testid="review-detail"');
    expect(html).toContain('data-submission-id="submission-older"');
    expect(html).toContain('data-submission-status="submitted"');
    expect(html).toContain('data-has-precheck="yes"');
    expect(html).toContain('data-locale="en"');
    expect(html).toContain('Recent decisions');
    expect(html).toContain('Omar Haddad');
    expect(state.queueCalls).toBeGreaterThan(0);
    expect(state.historyCalls).toBeGreaterThan(0);
  });

  it('returns not found for a requested submission id that does not exist', async () => {
    state.locale = 'en';
    state.user = { id: 'reviewer-1', role: 'reviewer' };
    state.queue = [];
    state.history = [];
    state.submissions = [];
    state.detailCalls = [];
    state.detailError = new AppError('not_found', 404);
    await expect(
      ReviewPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({ submission: 'missing-submission' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.detailCalls).toEqual(['missing-submission']);
    state.detailError = null;
  });

  it('renders the review screen in Arabic when no pre-check is available', async () => {
    state.locale = 'ar';
    state.user = { id: 'reviewer-1', role: 'reviewer' };
    state.detailError = null;
    const submission = submissionView({
      id: 'submission-arabic',
      locale: 'ar',
      learnerName: 'ليلى منصور',
      notes:
        'الإطار الأمامي الأيسر في سيارتي هيونداي إلنترا موديل 2016، وهي مركونة على أرض مستوية وفرامل اليد مشدودة. المقاس 205/55 R16 91V وآخر أربعة أرقام من رمز DOT هي 2319.',
      precheck: null,
    });
    state.queue = [submission];
    state.history = [];
    state.submissions = [submission];
    state.detailCalls = [];
    const element = await ReviewPage({
      params: Promise.resolve({ locale: 'ar' }),
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain('المهام العملية للمراجعة');
    expect(html).toContain('بانتظار المراجعة');
    expect(html).toContain('أحدث القرارات');
    expect(html).toContain('ليلى منصور');
    expect(html).toContain(AR_TITLE);
    expect(html).toContain('data-has-precheck="no"');
    expect(html).toContain('data-locale="ar"');
    expect(html).not.toContain('Practical assessments to review');
    expect(html).not.toContain('Recent decisions');
  });
});
