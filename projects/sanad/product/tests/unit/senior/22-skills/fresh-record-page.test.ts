import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type {
  PracticalSubmissionView,
  PracticalTaskView,
} from '@/modules/skills/types';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  task: null as PracticalTaskView | null,
  submissions: [] as PracticalSubmissionView[],
  user: { id: 'learner-1', role: 'user' as const },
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
  getPracticalTaskView: async (taskId: string) =>
    state.task && taskId.trim() === state.task.id ? state.task : null,
  listLearnerSubmissions: async () => state.submissions,
  listProjectChoices: async () => [],
  syncAchievements: async () => 0,
  getLearningRecord: async () => {
    throw new Error('The learning record branch is not used in these tests.');
  },
  listPracticalTasksForSkills: async () => [],
}));

vi.mock('@/modules/uploads/components/UploadButton', async () => {
  const ReactModule = await import('react');
  return {
    UploadButton: () =>
      ReactModule.createElement('div', { 'data-testid': 'mock-upload-button' }),
  };
});

vi.mock('@/modules/uploads/components/UploadGrid', async () => {
  const ReactModule = await import('react');
  return {
    UploadGrid: () =>
      ReactModule.createElement('div', { 'data-testid': 'mock-upload-grid' }),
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

import SkillsRecordPage from '@/app/[locale]/(app)/skills/record/page';

const TASK: PracticalTaskView = {
  id: 'auto-l1-basics-tyre-sidewall-record',
  field: 'automotive',
  level: 1,
  moduleSlug: 'auto-l1-basics',
  courseSlug: 'auto-l1-basics',
  title: {
    en: 'Photograph a tyre sidewall and record its size and date codes',
    ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع',
  },
  description: {
    en: 'Read the tyre size and date code from your own parked car.',
    ar: 'اقرأ مقاس الإطار ورمز التاريخ من سيارتك المتوقفة.',
  },
  instructions: {
    en: [
      'Park on level ground and apply the handbrake.',
      'Photograph the sidewall close enough to read every marking.',
    ],
    ar: [
      'أوقف السيارة على أرض مستوية وشدّ فرامل اليد.',
      'صوّر الجدار الجانبي عن قرب بحيث تظهر كل العلامات.',
    ],
  },
  requiredPhotos: {
    en: ['One close-up of the size and DOT markings', 'One wide photo of the wheel'],
    ar: ['صورة قريبة لعلامات المقاس و DOT', 'صورة واسعة للعجلة'],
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
};

function submission(
  overrides: Partial<PracticalSubmissionView> = {},
): PracticalSubmissionView {
  const at = '2026-02-01T10:00:00.000Z';
  return {
    id: 'submission-1',
    taskId: TASK.id,
    status: 'submitted',
    uploadIds: ['upload-1', 'upload-2'],
    notes:
      'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date code 2319.',
    projectId: null,
    feedback: null,
    locale: 'en',
    ownWorkConfirmedAt: at,
    decidedAt: null,
    createdAt: at,
    updatedAt: at,
    ...overrides,
  };
}

function submitButtonTag(html: string): string {
  const match =
    /<button[^>]*data-testid="practical-submit-button"[^>]*>/.exec(html);
  if (!match) throw new Error('The practical submit button was not rendered.');
  return match[0];
}

function hasDisabledAttribute(tag: string): boolean {
  return /\sdisabled(?:="[^"]*")?(?=[\s>])/.test(tag);
}

describe('senior fresh practical task page', () => {
  it('shows returned reviewer feedback and leaves the form open for a new submission', async () => {
    state.locale = 'en';
    state.task = TASK;
    state.submissions = [
      submission({
        status: 'returned',
        feedback:
          'The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read.',
      }),
    ];
    const element = await SkillsRecordPage({
      params: Promise.resolve({ locale: 'en' }),
      searchParams: Promise.resolve({ task: TASK.id }),
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain('Returned for changes');
    expect(html).toContain(
      'The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read.',
    );
    expect(html).toContain('data-testid="practical-submission-form"');
    expect(hasDisabledAttribute(submitButtonTag(html))).toBe(false);
  });

  it('shows the withdrawal reason and leaves the form open for new evidence', async () => {
    state.locale = 'en';
    state.task = TASK;
    state.submissions = [
      submission({
        status: 'withdrawn',
        feedback:
          'The sidewall photo was copied from a different car listing; send your own photo.',
        decidedAt: '2026-02-03T10:00:00.000Z',
      }),
    ];
    const element = await SkillsRecordPage({
      params: Promise.resolve({ locale: 'en' }),
      searchParams: Promise.resolve({ task: TASK.id }),
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain('Approved work withdrawn');
    expect(html).toContain('This approval was withdrawn. You can submit new evidence.');
    expect(html).toContain(
      'The sidewall photo was copied from a different car listing; send your own photo.',
    );
    expect(hasDisabledAttribute(submitButtonTag(html))).toBe(false);
  });

  it('locks the form while a submission is waiting for review and after approval', async () => {
    state.locale = 'en';
    state.task = TASK;
    state.submissions = [submission({ status: 'submitted' })];
    const waitingHtml = renderToStaticMarkup(
      await SkillsRecordPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({ task: TASK.id }),
      }),
    );
    expect(waitingHtml).toContain('Submitted, waiting for review');
    expect(hasDisabledAttribute(submitButtonTag(waitingHtml))).toBe(true);

    state.submissions = [
      submission({
        status: 'approved',
        decidedAt: '2026-02-03T10:00:00.000Z',
      }),
    ];
    const approvedHtml = renderToStaticMarkup(
      await SkillsRecordPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({ task: TASK.id }),
      }),
    );
    expect(approvedHtml).toContain('A reviewer confirmed this practical task.');
    expect(hasDisabledAttribute(submitButtonTag(approvedHtml))).toBe(true);
  });

  it('returns not found when the requested practical task does not exist', async () => {
    state.task = null;
    state.submissions = [];
    await expect(
      SkillsRecordPage({
        params: Promise.resolve({ locale: 'en' }),
        searchParams: Promise.resolve({ task: 'no-such-task' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
