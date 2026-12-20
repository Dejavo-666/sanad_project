import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type {
  ReviewSubmissionView,
  SkillsPrecheck,
} from '@/modules/skills/types';

const state = vi.hoisted(() => ({ locale: 'en' as 'en' | 'ar' }));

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

vi.mock('@/modules/skills/components/ReviewEvidence', async () => {
  const ReactModule = await import('react');
  return {
    ReviewEvidence: ({
      uploads,
    }: {
      uploads: ReadonlyArray<{ id: string; originalName: string }>;
    }) =>
      ReactModule.createElement(
        'ul',
        { 'data-testid': 'mock-review-evidence' },
        uploads.map((upload) =>
          ReactModule.createElement('li', { key: upload.id }, upload.originalName),
        ),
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

import { ReviewDetail } from '@/modules/skills/components/ReviewDetail';
import { formatSkillDate } from '@/modules/skills/format';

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

describe('senior fresh review detail content', () => {
  it('shows the pre-check, notes, evidence and marking form for a submitted English review', async () => {
    state.locale = 'en';
    const submission = submissionView({
      id: 'submission-english',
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
    });
    const html = renderToStaticMarkup(
      await ReviewDetail({ submission, locale: 'en' }),
    );
    expect(html).toContain('data-testid="review-detail"');
    expect(html).toContain('data-submission-id="submission-english"');
    expect(html).toContain('data-submission-status="submitted"');
    expect(html).toContain(EN_TITLE);
    expect(html).toContain('Layla Mansour');
    expect(html).toContain(submission.notes!);
    expect(html).toContain('sidewall-close.jpg');
    expect(html).toContain('AI pre-check, not a decision');
    expect(html).toContain(PRECHECK.summary);
    expect(html).toContain(PRECHECK.visibleEvidence[0]!);
    expect(html).toContain('Marking points');
    expect(html).toContain(PRECHECK.doubts[0]!);
    expect(html).toContain('Marking list');
    expect(html).toContain('Answer every point before approving.');
    expect(html).toContain('Marking point 1');
    expect(html).toContain(submission.markingList.en[0]!);
    expect(html).toContain('Met');
    expect(html).toContain('Not met');
    expect(html).toContain('Can be seen');
    expect(html).toContain('Feedback for the learner');
    expect(html).toContain('Approve');
    expect(html).toContain('Return with feedback');
    expect(html).not.toContain('Decision log');
  });

  it('renders the Arabic review detail with no pre-check available', async () => {
    state.locale = 'ar';
    const submission = submissionView({
      id: 'submission-arabic',
      locale: 'ar',
      learnerName: 'ليلى منصور',
      notes:
        'الإطار الأمامي الأيسر في سيارتي هيونداي إلنترا موديل 2016، وهي مركونة على أرض مستوية وفرامل اليد مشدودة. المقاس 205/55 R16 91V وآخر أربعة أرقام من رمز DOT هي 2319.',
      precheck: null,
      uploadIds: ['upload-1'],
      uploads: [
        {
          id: 'upload-1',
          kind: 'image',
          mime: 'image/jpeg',
          originalName: 'جانب-الإطار.jpg',
          url: '/api/uploads/upload-1',
          thumbUrl: null,
          width: 1200,
          height: 800,
          durationS: null,
        },
      ],
    });
    const html = renderToStaticMarkup(
      await ReviewDetail({ submission, locale: 'ar' }),
    );
    expect(html).toContain('data-testid="review-detail"');
    expect(html).toContain('data-submission-status="submitted"');
    expect(html).toContain('مراجعة الإرسال');
    expect(html).toContain('بانتظار المراجعة');
    expect(html).toContain(AR_TITLE);
    expect(html).toContain('ليلى منصور');
    expect(html).toContain('جانب-الإطار.jpg');
    expect(html).toContain('فحص أولي بالذكاء الاصطناعي، وليس قرارًا');
    expect(html).toContain('لا يوجد فحص أولي متاح');
    expect(html).toContain('قائمة التقييم');
    expect(html).toContain('أجب عن كل نقطة قبل الموافقة.');
    expect(html).toContain('متحقق');
    expect(html).toContain('غير متحقق');
    expect(html).toContain('لا يمكن رؤيته');
    expect(html).toContain('ملاحظات للمتعلّم');
    expect(html).toContain('وافق');
    expect(html).toContain('أعد مع ملاحظات');
    expect(html).not.toContain('No pre-check available');
    expect(html).not.toContain('Submission review');
    expect(html).not.toContain('Approve');
  });

  it('shows the decision log and the withdraw form for an approved submission', async () => {
    state.locale = 'en';
    const decidedAt = '2026-02-03T10:00:00.000Z';
    const submission = submissionView({
      id: 'submission-approved',
      status: 'approved',
      decidedAt,
      precheck: null,
      decisions: [
        {
          id: 'decision-1',
          decision: 'approved',
          marking: [{ index: 0, result: 'met' }],
          feedback: null,
          createdAt: decidedAt,
        },
      ],
    });
    const html = renderToStaticMarkup(
      await ReviewDetail({ submission, locale: 'en' }),
    );
    expect(html).toContain('data-submission-status="approved"');
    expect(html).toContain('Decision log');
    expect(html).toContain('Approved');
    expect(html).toContain(formatSkillDate(decidedAt, 'en'));
    expect(html).toContain('data-testid="withdraw-form"');
    expect(html).toContain('Withdraw approval');
    expect(html).toContain('Give the reason for withdrawing this approval.');
    expect(html).toContain('Reason');
    expect(html).not.toContain('Answer every point before approving.');
    expect(html).not.toContain('Marking list');
  });
});
