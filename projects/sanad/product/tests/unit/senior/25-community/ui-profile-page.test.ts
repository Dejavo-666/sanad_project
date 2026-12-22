import fs from 'node:fs';
import path from 'node:path';
import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type {
  CommunityPostCardView,
  CommunityProfileDto,
  ProfileRelation,
} from '@/modules/community/types';
import type { PublicSkillsResult } from '@/modules/skills/types';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  profile: null as {
    profile: CommunityProfileDto;
    relation: ProfileRelation;
    userId: string;
  } | null,
  posts: [] as CommunityPostCardView[],
  skills: null as PublicSkillsResult | null,
  user: { id: 'viewer-1', role: 'user' as const },
}));

vi.mock('next-intl', async () => {
  const fsModule = await import('node:fs');
  const pathModule = await import('node:path');
  const loadMessages = (locale: 'en' | 'ar'): Record<string, unknown> => {
    const dir = pathModule.join(process.cwd(), 'messages', locale);
    const merged: Record<string, unknown> = {};
    for (const name of fsModule.readdirSync(dir)) {
      if (!name.endsWith('.json')) continue;
      merged[name.slice(0, -5)] = JSON.parse(
        fsModule.readFileSync(pathModule.join(dir, name), 'utf8'),
      ) as Record<string, unknown>;
    }
    return merged;
  };
  const translate = (namespace: string | undefined) => {
    const all = loadMessages(state.locale);
    const root = namespace ? all[namespace] : all;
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
  };
  return {
    hasLocale: (locales: readonly string[], locale: string) => locales.includes(locale),
    useLocale: () => state.locale,
    useTranslations: (namespace?: string) => translate(namespace),
    useFormatter: () => ({
      dateTime: () => '21 Dec 2026',
      number: (value: number) => String(value),
    }),
  };
});

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace?: string) => {
    const fsModule = await import('node:fs');
    const pathModule = await import('node:path');
    const file = pathModule.join(
      process.cwd(),
      'messages',
      state.locale,
      `${namespace ?? 'ui'}.json`,
    );
    const data = JSON.parse(fsModule.readFileSync(file, 'utf8')) as Record<string, unknown>;
    return (key: string, values?: Record<string, string | number>): string => {
      let current: unknown = data;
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

vi.mock('@/modules/community/service', () => ({
  getProfileByHandle: async () => state.profile,
  listProfilePosts: async () => state.posts,
}));

vi.mock('@/modules/skills/service', () => ({
  getPublicSkills: async () => state.skills,
}));

vi.mock('@/i18n/navigation', async () => {
  const React = await import('react');
  return {
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
      return React.createElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    usePathname: () => '/',
  };
});

import PublicProfilePage from '@/app/[locale]/(app)/u/[handle]/page';

function readCommunityMessages(locale: 'en' | 'ar'): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, 'community.json'),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

function communityText(locale: 'en' | 'ar', keyPath: string): string {
  let current: unknown = readCommunityMessages(locale);
  for (const part of keyPath.split('.')) {
    current =
      typeof current === 'object' && current !== null
        ? (current as Record<string, unknown>)[part]
        : undefined;
  }
  return typeof current === 'string' ? current : keyPath;
}

function publicProfile(
  overrides: Partial<{ visible: boolean; displayName: string }> = {},
): {
  profile: CommunityProfileDto;
  relation: ProfileRelation;
  userId: string;
} {
  return {
    profile: {
      handle: 'rana-fixes',
      displayName: overrides.displayName ?? 'Rana Fixes',
      bio: 'I fix kitchen taps and old family cars in my spare time.',
      followersCount: 2,
    },
    relation: {
      isSelf: false,
      isFollowing: false,
      isBlocked: false,
      visible: overrides.visible ?? true,
    },
    userId: 'rana-user-id',
  };
}

function skillsWithLevel(
  level: PublicSkillsResult['categories'][number]['level'],
): PublicSkillsResult {
  return {
    categories: [
      {
        slug: 'plumbing',
        icon: 'wrench',
        name: { en: 'Plumbing', ar: 'السباكة' },
        description: { en: 'Home plumbing work', ar: 'أعمال السباكة المنزلية' },
        level,
        levelsDone: { '1': true, '2': true, '3': true, '4': true },
        modules: [],
        finishedModules: [],
        testedOutModules: [],
        projects: { started: 2, completed: 2, solved: 2 },
        isPublic: true,
        approvedTasks: [],
        competency: {
          demonstrated: false,
          tasks: [],
          requiredApprovedTasks: 3,
          requiredLevel2Task: true,
          requiredReviewers: 1,
          distinctReviewers: 0,
          hasLevel2OrAbove: false,
        },
      },
    ],
    experience: {
      startedProjects: 2,
      completedProjects: 2,
      solvedProjects: 2,
      daysWorked: 3,
    },
  };
}

describe('senior community public profile page', () => {
  it('shows the chosen skill level in the page language, not as a raw enum value', async () => {
    state.profile = publicProfile();
    state.posts = [];
    state.skills = skillsWithLevel('advanced');
    for (const locale of ['en', 'ar'] as const) {
      state.locale = locale;
      const html = renderToStaticMarkup(
        await PublicProfilePage({
          params: Promise.resolve({ locale, handle: 'rana-fixes' }),
        }),
      );
      const expected = locale === 'en' ? 'Advanced' : 'متقدّم';
      expect(html, locale).toContain('data-testid="profile-skills"');
      expect(html, locale).toContain(expected);
      expect(html, locale).not.toMatch(/>\s*advanced\s*</);
      expect(html, locale).not.toContain('raw="advanced"');
    }
  });

  it('does not use the no-published-posts message for an empty skills section', async () => {
    state.locale = 'en';
    state.profile = publicProfile();
    state.posts = [];
    state.skills = {
      categories: [],
      experience: {
        startedProjects: 0,
        completedProjects: 0,
        solvedProjects: 0,
        daysWorked: 0,
      },
    };
    const html = renderToStaticMarkup(
      await PublicProfilePage({
        params: Promise.resolve({ locale: 'en', handle: 'rana-fixes' }),
      }),
    );
    const skillsStart = html.indexOf('id="profile-skills"');
    expect(skillsStart).toBeGreaterThan(-1);
    const skillsHtml = html.slice(skillsStart);
    expect(skillsHtml).not.toContain(communityText('en', 'profile.noPosts'));
  });

  it('shows the hidden-profile message and does not render posts or skills when hidden', async () => {
    state.locale = 'ar';
    state.profile = publicProfile({ visible: false });
    state.posts = [
      {
        id: 'post-hidden-should-not-show',
        kind: 'tip',
        title: 'Wrap thread tape clockwise on the fitting',
        snippet: 'Wrap thread tape clockwise.',
        author: { handle: 'rana-fixes', displayName: 'Rana Fixes' },
        categorySlug: 'plumbing',
        locale: 'ar',
        status: 'published',
        trust: 'community',
        createdAt: '2026-12-21T10:00:00.000Z',
        publishedAt: '2026-12-21T10:00:00.000Z',
        likeCount: 0,
        commentCount: 0,
        liked: false,
        bookmarked: false,
        followingAuthor: false,
        media: [],
      },
    ];
    state.skills = skillsWithLevel('advanced');
    const html = renderToStaticMarkup(
      await PublicProfilePage({
        params: Promise.resolve({ locale: 'ar', handle: 'rana-fixes' }),
      }),
    );
    expect(html).toContain('data-testid="profile-hidden"');
    expect(html).toContain(communityText('ar', 'profile.hidden'));
    expect(html).not.toContain('data-testid="community-profile-page"');
    expect(html).not.toContain('post-hidden-should-not-show');
  });
});
