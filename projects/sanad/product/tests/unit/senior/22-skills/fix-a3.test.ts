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

function withdrawnAchievement(
  overrides: Partial<AchievementView>,
): AchievementView {
  return {
    id: 'achievement-withdrawn',
    kind: 'practical',
    refId: 'submission-2',
    publicCode: 'K7M2PQ9X4RTZ',
    publicCodeFormatted: 'K7M2-PQ9X-4RTZ',
    public: true,
    revokedAt: '2026-01-21T10:00:00.000Z',
    data: { earnedAt: '2026-01-18T10:00:00.000Z' },
    createdAt: '2026-01-10T10:00:00.000Z',
    title: {
      en: 'Photograph a tyre sidewall and record its size and date codes',
      ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع',
    },
    courseStatus: null,
    level: 1,
    field: 'automotive',
    taskId: 'auto-l1-basics-tyre-sidewall-record',
    reviewerCount: 1,
    ...overrides,
  };
}

function recordFor(entry: AchievementView): LearningRecordView {
  return {
    holderName: 'Layla Mansour',
    achievements: [entry],
    modulesFinished: [],
    modulesTestedOut: [],
    levelsDone: [],
    practicalsApproved: [],
    practicalsWithdrawn: [entry],
    statement: EN_STATEMENT,
  };
}

describe('senior skills fix a3: withdrawn date fallbacks', () => {
  it('shows the revocation date even when a withdrawn practical has no earnedAt fact', async () => {
    const withdrawnDate = '2026-01-21T10:00:00.000Z';
    const createdAt = '2026-01-10T10:00:00.000Z';
    const entry = withdrawnAchievement({
      revokedAt: withdrawnDate,
      data: {},
      createdAt,
    });

    state.locale = 'en';
    const htmlEn = renderToStaticMarkup(
      await RecordDocument({ record: recordFor(entry), locale: 'en' }),
    );
    expect(htmlEn).toContain(
      `Withdrawn on ${formatSkillDate(withdrawnDate, 'en')}`,
    );
    expect(htmlEn).not.toContain(formatSkillDate(createdAt, 'en'));

    state.locale = 'ar';
    const htmlAr = renderToStaticMarkup(
      await RecordDocument({
        record: {
          ...recordFor(entry),
          holderName: 'ليلى منصور',
          statement: AR_STATEMENT,
        },
        locale: 'ar',
      }),
    );
    expect(htmlAr).toContain(formatSkillDate(withdrawnDate, 'ar'));
    expect(htmlAr).not.toContain(formatSkillDate(createdAt, 'ar'));
  });

  it('falls back to createdAt rather than the approval date when a withdrawn entry lacks revokedAt', async () => {
    const approvalDate = '2026-01-18T10:00:00.000Z';
    const createdAt = '2026-01-10T10:00:00.000Z';
    const entry = withdrawnAchievement({
      revokedAt: null,
      data: { earnedAt: approvalDate },
      createdAt,
    });

    state.locale = 'en';
    const html = renderToStaticMarkup(
      await RecordDocument({ record: recordFor(entry), locale: 'en' }),
    );
    expect(html).toContain(
      `Withdrawn on ${formatSkillDate(createdAt, 'en')}`,
    );
    expect(html).not.toContain(formatSkillDate(approvalDate, 'en'));
  });
});
