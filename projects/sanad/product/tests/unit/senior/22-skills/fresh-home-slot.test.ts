import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type {
  SkillCategoryProfile,
  SkillProfile,
} from '@/modules/skills/types';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  profile: null as SkillProfile | null,
}));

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

vi.mock('@/modules/skills/service', () => ({
  getSkillProfile: async () => state.profile,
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

import { getNavItems } from '@/config/nav';
import { SkillsSlot } from '@/modules/home/components/slots/SkillsSlot';

function category(
  slug: string,
  level: SkillCategoryProfile['level'],
  name: { en: string; ar: string },
  options: { approved?: number; solved?: number } = {},
): SkillCategoryProfile {
  const approvedTasks = Array.from({ length: options.approved ?? 0 }, (_, index) => ({
    submissionId: `${slug}-submission-${index}`,
    taskId: `${slug}-task-${index}`,
    title: { en: `${name.en} task ${index + 1}`, ar: `مهمة ${name.ar} ${index + 1}` },
    level: 1,
    field: slug,
    approvedAt: '2026-02-01T10:00:00.000Z',
    reviewerIds: ['reviewer-1'],
    publicCode: `K7M2PQ9X4RT${index}`,
    achievementId: `${slug}-achievement-${index}`,
  }));
  return {
    slug,
    icon: 'wrench',
    name,
    description: {
      en: `Practical learning in ${name.en.toLowerCase()}`,
      ar: `تعلّم عملي في ${name.ar}`,
    },
    level,
    levelsDone: { '1': false, '2': false, '3': false, '4': false },
    modules: [],
    finishedModules: [],
    testedOutModules: [],
    projects: {
      started: 0,
      completed: 0,
      solved: options.solved ?? 0,
    },
    approvedTasks,
    competency: {
      demonstrated: false,
      tasks: approvedTasks,
      requiredApprovedTasks: 3,
      requiredLevel2Task: true,
      requiredReviewers: 1,
      distinctReviewers: 0,
      hasLevel2OrAbove: false,
      missing: [],
    },
    nextStep: { targetKind: 'none', targetLevel: null, missing: [], href: null },
    isPublic: true,
  };
}

function profileWith(categories: SkillCategoryProfile[]): SkillProfile {
  return {
    userId: 'learner-1',
    categories,
    experience: {
      startedProjects: 5,
      completedProjects: 4,
      solvedProjects: 3,
      daysWorked: 7,
    },
    achievements: [],
  };
}

describe('senior fresh home skills slot and navigation', () => {
  it('shows the top three categories with activity in the requested language', async () => {
    const categories = [
      category('brakes', 'advanced', {
        en: 'Brakes and wheel hubs',
        ar: 'المكابح ومحاور العجلات',
      }, { approved: 2 }),
      category('engines', 'advanced', {
        en: 'Engine servicing',
        ar: 'صيانة المحرك',
      }),
      category('wires', 'developing', {
        en: 'Home wiring',
        ar: 'الكهرباء المنزلية',
      }, { approved: 3 }),
      category('garden', 'beginner', {
        en: 'Garden irrigation',
        ar: 'ري الحدائق',
      }, { solved: 1 }),
      category('quiet', 'not_started', {
        en: 'Carpentry',
        ar: 'النجارة',
      }),
    ];
    state.profile = profileWith(categories);

    state.locale = 'en';
    const htmlEn = renderToStaticMarkup(
      await SkillsSlot({ userId: 'learner-1', locale: 'en' }),
    );
    expect(htmlEn).toContain('data-testid="skills-slot"');
    expect(htmlEn).toContain('Brakes and wheel hubs');
    expect(htmlEn).toContain('Engine servicing');
    expect(htmlEn).toContain('Home wiring');
    expect(htmlEn).not.toContain('Garden irrigation');
    expect(htmlEn).not.toContain('Carpentry');
    expect(htmlEn).toContain('Advanced');
    expect(htmlEn).toContain('Developing');
    expect(htmlEn).toContain('Completed projects: 4 · Days worked: 7');
    expect(htmlEn).toContain('href="/skills"');
    expect(htmlEn.indexOf('Brakes and wheel hubs')).toBeLessThan(
      htmlEn.indexOf('Engine servicing'),
    );
    expect(htmlEn.indexOf('Engine servicing')).toBeLessThan(
      htmlEn.indexOf('Home wiring'),
    );

    state.locale = 'ar';
    const htmlAr = renderToStaticMarkup(
      await SkillsSlot({ userId: 'learner-1', locale: 'ar' }),
    );
    expect(htmlAr).toContain('المكابح ومحاور العجلات');
    expect(htmlAr).toContain('صيانة المحرك');
    expect(htmlAr).toContain('الكهرباء المنزلية');
    expect(htmlAr).not.toContain('ري الحدائق');
    expect(htmlAr).not.toContain('النجارة');
    expect(htmlAr).toContain('متقدّم');
    expect(htmlAr).toContain('في طور التعلّم');
    expect(htmlAr).toContain('المشاريع المكتملة: 4 · أيام العمل: 7');
    expect(htmlAr).not.toContain('Brakes and wheel hubs');
    expect(htmlAr).not.toContain('Advanced');
  });

  it('renders nothing when no category has any activity', async () => {
    state.locale = 'en';
    state.profile = profileWith([
      category('quiet', 'not_started', { en: 'Carpentry', ar: 'النجارة' }),
    ]);
    const element = await SkillsSlot({ userId: 'learner-1', locale: 'en' });
    expect(element).toBeNull();
  });

  it('enables the skills item in navigation with its award icon', () => {
    const items = getNavItems();
    const skills = items.find((item) => item.key === 'skills');
    expect(skills).toMatchObject({
      key: 'skills',
      href: '/skills',
      icon: 'award',
      enabled: true,
    });
  });
});
