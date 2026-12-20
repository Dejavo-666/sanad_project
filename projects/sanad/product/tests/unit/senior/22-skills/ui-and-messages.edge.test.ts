import fs from 'node:fs';
import path from 'node:path';
import type { ComponentProps, ReactNode } from 'react';
import { IntlMessageFormat } from 'intl-messageformat';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type {
  AchievementView,
  LearningRecordView,
  SkillCategoryProfile,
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
      root = undefined;
      if (namespace.startsWith('skills.')) {
        root = data;
        for (const part of namespace.slice('skills.'.length).split('.')) {
          root =
            typeof root === 'object' && root !== null
              ? (root as Record<string, unknown>)[part]
              : undefined;
        }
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
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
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

vi.mock('@/modules/skills/components/MissingRequirementsList', () => ({
  MissingRequirementsList: () => null,
}));

import { RecordDocument } from '@/modules/skills/components/RecordDocument';
import { SkillCategoryCard } from '@/modules/skills/components/SkillCategoryCard';
import { skillStatement } from '@/modules/skills/skills-copy';

const EN_STATEMENT =
  'Issued by Sanad. This is not a government licence or a recognised vocational qualification.';
const AR_STATEMENT =
  'صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.';

function readJson(file: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), file), 'utf8')) as Record<
    string,
    unknown
  >;
}

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') return [prefix];
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
      flattenKeys(child, prefix.length > 0 ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value === 'object' && value !== null) {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings);
  }
  return [];
}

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

describe('senior skills messages in both languages', () => {
  it('has the same keys in English and Arabic skills messages and nav skills labels', () => {
    const en = readJson('messages/en/skills.json');
    const ar = readJson('messages/ar/skills.json');
    expect(flattenKeys(en).sort()).toEqual(flattenKeys(ar).sort());
    const enNav = readJson('messages/en/nav.json') as {
      items?: { skills?: string };
    };
    const arNav = readJson('messages/ar/nav.json') as {
      items?: { skills?: string };
    };
    expect(enNav.items?.skills?.trim().length).toBeGreaterThan(0);
    expect(arNav.items?.skills?.trim().length).toBeGreaterThan(0);
  });

  it('uses the exact required statement, level names and competency badge in both languages', () => {
    const en = readJson('messages/en/skills.json');
    const ar = readJson('messages/ar/skills.json');
    expect(String(en.statement).replace('{brand}', 'Sanad')).toBe(EN_STATEMENT);
    expect(String(ar.statement).replace('{brand}', 'سند')).toBe(AR_STATEMENT);
    expect(skillStatement('en')).toBe(EN_STATEMENT);
    expect(skillStatement('ar')).toBe(AR_STATEMENT);
    expect(en.levels).toMatchObject({
      beginner: 'Beginner',
      developing: 'Developing',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    });
    expect(ar.levels).toMatchObject({
      beginner: 'مبتدئ',
      developing: 'في طور التعلّم',
      intermediate: 'متوسط',
      advanced: 'متقدّم',
    });
    expect((ar.competency as { badge?: string }).badge).toBe('كفاءة مُثبتة');
    expect((en.competency as { badge?: string }).badge).toBe(
      'Competency demonstrated',
    );
  });

  it('provides zero, one, two, few, many and other Arabic plural forms for every plural message', () => {
    const ar = readJson('messages/ar/skills.json');
    const en = readJson('messages/en/skills.json');
    const arabicPlurals = collectStrings(ar).filter((text) =>
      text.includes(', plural,'),
    );
    expect(arabicPlurals.length).toBeGreaterThanOrEqual(8);
    for (const text of arabicPlurals) {
      // Arabic's CLDR zero category is exactly n = 0, so an exact `=0 {`
      // branch is the same zero form (review item 3 asks for it on
      // reviewedBy so English and Arabic agree).
      expect(text, `zero in ${text}`).toMatch(/(?:\bzero|=0) \{/);
      for (const category of ['one', 'two', 'few', 'many', 'other']) {
        expect(text, `${category} in ${text}`).toContain(`${category} {`);
      }
    }
    for (const text of collectStrings(en).filter((entry) =>
      entry.includes(', plural,'),
    )) {
      expect(text).toContain('other {');
    }
  });
});

describe('senior skills print documents', () => {
  const baseRecord: LearningRecordView = {
    holderName: 'Layla Mansour',
    achievements: [],
    modulesFinished: [
      achievement({
        id: 'a-finished',
        kind: 'course',
        refId: 'course-1',
        courseStatus: 'finished',
        title: {
          en: 'Engine oil and filter service',
          ar: 'تغيير زيت المحرك والفلتر',
        },
        data: { earnedAt: '2026-01-15T10:00:00.000Z', status: 'finished' },
      }),
    ],
    modulesTestedOut: [
      achievement({
        id: 'a-tested',
        kind: 'course',
        refId: 'course-2',
        courseStatus: 'tested_out',
        public: false,
        title: {
          en: 'Tyre pressure and tread check',
          ar: 'فحص ضغط الإطارات ومداسها',
        },
        data: { earnedAt: '2026-01-16T10:00:00.000Z', status: 'tested_out' },
      }),
    ],
    levelsDone: [
      achievement({
        id: 'a-skill',
        kind: 'skill',
        refId: 'automotive:1',
        field: 'automotive',
        level: 1,
        title: { en: 'Automotive — Level 1', ar: 'السيارات — المستوى 1' },
        data: { earnedAt: '2026-01-16T10:00:00.000Z', field: 'automotive', level: 1 },
      }),
    ],
    practicalsApproved: [
      achievement({
        id: 'a-practical',
        kind: 'practical',
        refId: 'submission-1',
        field: 'automotive',
        level: 1,
        taskId: 'auto-l1-basics-tyre-sidewall-record',
        reviewerCount: 2,
        title: {
          en: '<script>alert("x")</script> Photograph a tyre sidewall',
          ar: 'صوّر جانب إطار سيارتك',
        },
        data: { earnedAt: '2026-01-20T10:00:00.000Z' },
      }),
    ],
    practicalsWithdrawn: [
      achievement({
        id: 'a-withdrawn',
        kind: 'practical',
        refId: 'submission-2',
        field: 'automotive',
        level: 1,
        revokedAt: '2026-01-21T10:00:00.000Z',
        title: {
          en: 'Measure and photograph tyre tread',
          ar: 'قس و صوّر مداس الإطار',
        },
        data: { earnedAt: '2026-01-18T10:00:00.000Z' },
      }),
    ],
    statement: EN_STATEMENT,
  };

  it('renders the learning record with statement, tested-out label, escaped text, grouped code in bdi and print classes in English', async () => {
    state.locale = 'en';
    const element = await RecordDocument({
      record: baseRecord,
      locale: 'en',
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain('data-testid="learning-record"');
    expect(html).toContain('data-print-document="true"');
    expect(html).toContain(EN_STATEMENT);
    expect(html).not.toContain(AR_STATEMENT);
    expect(html).toContain('Module finished');
    expect(html).toContain('Module tested out');
    expect(html).toContain('Verification off');
    expect(html).toContain('Withdrawn');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toMatch(
      /<bdi[^>]*dir="ltr"[^>]*>K7M2-PQ9X-4RTZ<\/bdi>/,
    );
    expect(html).toContain('print:hidden');
  });

  it('renders the Arabic learning record right-to-left content with the exact Arabic statement and bdi code', async () => {
    state.locale = 'ar';
    const record: LearningRecordView = {
      ...baseRecord,
      holderName: 'ليلى منصور',
      statement: AR_STATEMENT,
    };
    const element = await RecordDocument({ record, locale: 'ar' });
    const html = renderToStaticMarkup(element);
    expect(html).toContain(AR_STATEMENT);
    expect(html).not.toContain(EN_STATEMENT);
    expect(html).toContain('وحدة مجتازة بالاختبار');
    expect(html).toContain('مسحوب');
    expect(html).toMatch(
      /<bdi[^>]*dir="ltr"[^>]*>K7M2-PQ9X-4RTZ<\/bdi>/,
    );
    expect(html).toContain('data-print-document="true"');
  });

  it('shows certificate codes in groups of four on the skills page', async () => {
    state.locale = 'en';
    const category: SkillCategoryProfile = {
      slug: 'automotive',
      icon: 'wrench',
      name: { en: 'Automotive', ar: 'السيارات' },
      description: { en: 'Car care', ar: 'العناية بالسيارة' },
      level: 'beginner',
      levelsDone: { '1': false, '2': false, '3': false, '4': false },
      modules: [],
      finishedModules: [],
      testedOutModules: [],
      projects: { started: 1, completed: 0, solved: 0 },
      approvedTasks: [
        {
          submissionId: 'submission-1',
          taskId: 'auto-l1-basics-tyre-sidewall-record',
          title: {
            en: 'Photograph a tyre sidewall and record its size and date codes',
            ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس ورمز تاريخ الصنع',
          },
          level: 1,
          field: 'automotive',
          approvedAt: '2026-01-20T10:00:00.000Z',
          reviewerIds: [],
          publicCode: 'K7M2PQ9X4RTZ',
          achievementId: 'a-practical',
        },
      ],
      competency: {
        demonstrated: false,
        tasks: [],
        requiredApprovedTasks: 3,
        requiredLevel2Task: true,
        requiredReviewers: 1,
        distinctReviewers: 0,
        hasLevel2OrAbove: false,
        missing: [],
      },
      nextStep: {
        targetKind: 'level',
        targetLevel: 'developing',
        missing: [],
        href: '/academy/automotive',
      },
      isPublic: false,
    };
    const element = await SkillCategoryCard({ category, locale: 'en' });
    const html = renderToStaticMarkup(element);
    expect(html).toContain('/skills/certificate/K7M2PQ9X4RTZ');
    expect(html).toContain('K7M2-PQ9X-4RTZ');
    expect(html).toMatch(
      /<bdi[^>]*dir="ltr"[^>]*>K7M2-PQ9X-4RTZ<\/bdi>/,
    );
  });

  it('keeps A4 print rules that hide app chrome and enforce readable print sizes', () => {
    const css = fs.readFileSync(
      path.join(process.cwd(), 'src', 'app', 'globals.css'),
      'utf8',
    );
    expect(css).toContain('@page');
    expect(css).toContain('size: A4');
    expect(css).toContain('[data-print-document]');
    expect(css).toContain('font-size: 12pt !important');
    const certificatePage = fs.readFileSync(
      path.join(
        process.cwd(),
        'src',
        'app',
        '[locale]',
        '(app)',
        'skills',
        'certificate',
        '[code]',
        'page.tsx',
      ),
      'utf8',
    );
    expect(certificatePage).toContain('data-print-document="true"');
    expect(certificatePage).toContain('codeFormatted');
    expect(certificatePage).toContain('print:hidden');
    const recordPage = fs.readFileSync(
      path.join(
        process.cwd(),
        'src',
        'app',
        '[locale]',
        '(app)',
        'skills',
        'record',
        'page.tsx',
      ),
      'utf8',
    );
    expect(recordPage).toContain('print:hidden');
    for (const shellFile of [
      'TopBar.tsx',
      'SideNav.tsx',
      'BottomNav.tsx',
      'TestModeBanner.tsx',
    ]) {
      const source = fs.readFileSync(
        path.join(process.cwd(), 'src', 'components', 'shell', shellFile),
        'utf8',
      );
      expect(source, shellFile).toContain('print:hidden');
    }
  });
});

// Review item 4: Arabic text that says what the English says, in good Arabic.
describe('Arabic skills wording matches the English meaning', () => {
  const ar = readJson('messages/ar/skills.json') as {
    missing: { reviewers: string };
    practical: { withdrawnTitle: string };
    record: { approvedOn: string };
    page: { description: string };
    review: { feedbackHint: string; returnRequiresFeedback: string };
  };

  function formatAr(message: string, values: Record<string, string | number>) {
    return String(new IntlMessageFormat(message, 'ar').format(values));
  }

  it('words missing reviewers as an instruction to get approval, in every plural form', () => {
    const category = 'السيارات';
    expect(formatAr(ar.missing.reviewers, { count: 1, category })).toBe(
      'اطلب موافقة مراجع آخر مختلف على عملك في السيارات',
    );
    expect(formatAr(ar.missing.reviewers, { count: 2, category })).toBe(
      'اطلب موافقة مراجعَين آخرَين مختلفَين على عملك في السيارات',
    );
    expect(formatAr(ar.missing.reviewers, { count: 3, category })).toBe(
      'اطلب موافقة 3 مراجعين آخرين مختلفين على عملك في السيارات',
    );
    for (const count of [0, 1, 2, 3, 11, 100]) {
      const text = formatAr(ar.missing.reviewers, { count, category });
      expect(text.startsWith('اطلب موافقة'), String(count)).toBe(true);
      expect(text).not.toContain('راجع عملك');
    }
  });

  it('keeps gender agreement and plain wording in the fixed Arabic strings', () => {
    expect(ar.practical.withdrawnTitle).toBe('سُحبت الموافقة على العمل');
    expect(ar.record.approvedOn).toBe('تمت الموافقة عليه في {date}');
    expect(ar.page.description).toContain('بعد أن يؤكد مراجع دليلك');
    expect(ar.review.feedbackHint).toContain('إلى المتعلّم لتعديله');
    expect(ar.review.returnRequiresFeedback).toContain('قبل إعادته إلى المتعلّم');
  });
});
