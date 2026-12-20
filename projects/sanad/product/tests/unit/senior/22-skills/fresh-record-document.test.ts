import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type {
  AchievementView,
  LearningRecordView,
} from '@/modules/skills/types';

const state = vi.hoisted(() => ({ locale: 'en' as 'en' | 'ar' }));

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

import { RecordDocument } from '@/modules/skills/components/RecordDocument';
import { formatSkillDate } from '@/modules/skills/format';

const EN_STATEMENT =
  'Issued by Sanad. This is not a government licence or a recognised vocational qualification.';
const AR_STATEMENT =
  'صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.';

function achievement(
  overrides: Partial<AchievementView> &
    Pick<AchievementView, 'id' | 'kind' | 'refId' | 'title'>,
): AchievementView {
  return {
    publicCode: 'K7M2PQ9X4RTZ',
    publicCodeFormatted: 'K7M2-PQ9X-4RTZ',
    public: true,
    revokedAt: null,
    data: { earnedAt: '2026-02-01T10:00:00.000Z' },
    createdAt: '2026-02-01T10:00:00.000Z',
    courseStatus: null,
    level: null,
    field: null,
    taskId: null,
    reviewerCount: 0,
    ...overrides,
  };
}

describe('senior fresh learning record dates and statement', () => {
  it('shows the withdrawal date, not the approval date, for a withdrawn practical task', async () => {
    const approvalDate = '2026-01-18T10:00:00.000Z';
    const withdrawnDate = '2026-01-21T10:00:00.000Z';
    const withdrawn = achievement({
      id: 'achievement-withdrawn',
      kind: 'practical',
      refId: 'submission-2',
      field: 'automotive',
      level: 1,
      taskId: 'auto-l1-basics-tyre-sidewall-record',
      revokedAt: withdrawnDate,
      data: { earnedAt: approvalDate },
      title: {
        en: 'Photograph a tyre sidewall and record its size and date codes',
        ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع',
      },
    });
    const baseRecord: LearningRecordView = {
      holderName: 'Layla Mansour',
      achievements: [withdrawn],
      modulesFinished: [],
      modulesTestedOut: [],
      levelsDone: [],
      practicalsApproved: [],
      practicalsWithdrawn: [withdrawn],
      statement: EN_STATEMENT,
    };

    state.locale = 'en';
    const htmlEn = renderToStaticMarkup(
      await RecordDocument({ record: baseRecord, locale: 'en' }),
    );
    expect(htmlEn).toContain(
      `Withdrawn on ${formatSkillDate(withdrawnDate, 'en')}`,
    );
    expect(htmlEn).not.toContain(formatSkillDate(approvalDate, 'en'));

    state.locale = 'ar';
    const htmlAr = renderToStaticMarkup(
      await RecordDocument({
        record: {
          ...baseRecord,
          holderName: 'ليلى منصور',
          statement: AR_STATEMENT,
        },
        locale: 'ar',
      }),
    );
    expect(htmlAr).toContain(formatSkillDate(withdrawnDate, 'ar'));
    expect(htmlAr).not.toContain(formatSkillDate(approvalDate, 'ar'));
  });

  it('dates finished, tested-out, level and approved entries from their earnedAt facts', async () => {
    state.locale = 'en';
    const finishedDate = '2026-01-15T10:00:00.000Z';
    const testedOutDate = '2026-01-16T10:00:00.000Z';
    const levelDate = '2026-01-17T10:00:00.000Z';
    const approvedDate = '2026-01-20T10:00:00.000Z';
    const finished = achievement({
      id: 'achievement-finished',
      kind: 'course',
      refId: 'course-1',
      courseStatus: 'finished',
      title: {
        en: 'Engine oil and filter service',
        ar: 'تغيير زيت المحرك والفلتر',
      },
      data: { earnedAt: finishedDate, status: 'finished' },
    });
    const testedOut = achievement({
      id: 'achievement-tested',
      kind: 'course',
      refId: 'course-2',
      courseStatus: 'tested_out',
      title: {
        en: 'Tyre pressure and tread check',
        ar: 'فحص ضغط الإطارات ومداسها',
      },
      data: { earnedAt: testedOutDate, status: 'tested_out' },
    });
    const levelDone = achievement({
      id: 'achievement-level',
      kind: 'skill',
      refId: 'automotive:1',
      field: 'automotive',
      level: 1,
      title: { en: 'Automotive — Level 1', ar: 'السيارات — المستوى 1' },
      data: { earnedAt: levelDate, field: 'automotive', level: 1 },
    });
    const approved = achievement({
      id: 'achievement-approved',
      kind: 'practical',
      refId: 'submission-1',
      field: 'automotive',
      level: 1,
      reviewerCount: 2,
      title: {
        en: 'Photograph a tyre sidewall and record its size and date codes',
        ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع',
      },
      data: { earnedAt: approvedDate },
    });
    const record: LearningRecordView = {
      holderName: 'Omar Haddad',
      achievements: [finished, testedOut, levelDone, approved],
      modulesFinished: [finished],
      modulesTestedOut: [testedOut],
      levelsDone: [levelDone],
      practicalsApproved: [approved],
      practicalsWithdrawn: [],
      statement: EN_STATEMENT,
    };
    const html = renderToStaticMarkup(
      await RecordDocument({ record, locale: 'en' }),
    );
    expect(html).toContain(
      `Completed on ${formatSkillDate(finishedDate, 'en')}`,
    );
    expect(html).toContain(
      `Tested out on ${formatSkillDate(testedOutDate, 'en')}`,
    );
    expect(html).toContain(formatSkillDate(levelDate, 'en'));
    expect(html).toContain(
      `Approved on ${formatSkillDate(approvedDate, 'en')}`,
    );
    expect(html).toContain('Module finished');
    expect(html).toContain('Module tested out');
  });
});
