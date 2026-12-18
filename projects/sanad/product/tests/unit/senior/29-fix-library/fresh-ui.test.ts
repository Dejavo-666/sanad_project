import {
  createElement,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { createTestDb } from '@/db/client';
import {
  FixView,
} from '@/modules/fixes/components/FixView';
import {
  ReusedBadge,
  ShareFixesFirstNotice,
} from '@/modules/fixes/components/ReusedBadge';
import { ShareFixesSetting } from '@/modules/fixes/components/ShareFixesSetting';
import type { FixView as FixLibraryView } from '@/modules/fixes/types';
import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
import type { GuideContent, GuideView } from '@/modules/guides/types';
import type { ProjectDetailView } from '@/modules/projects/types';
import arFixes from '../../../../messages/ar/fixes.json';
import enFixes from '../../../../messages/en/fixes.json';
import arUi from '../../../../messages/ar/ui.json';
import enUi from '../../../../messages/en/ui.json';
import {
  fixtureContent,
  insertFix,
  seedUser,
} from './helpers';

vi.mock('@/i18n/navigation', async () => {
  const { createElement: mockCreateElement } = await import('react');
  return {
    useRouter: () => ({
      push: () => undefined,
      refresh: () => undefined,
    }),
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<
        string,
        unknown
      >,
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

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

const FirstGuideNotice = ShareFixesFirstNotice as unknown as ComponentType<{
  projectId?: string;
}>;

function wrap(element: ReactNode, locale: 'en' | 'ar' = 'en'): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: {
          fixes: locale === 'ar' ? arFixes : enFixes,
          ui: locale === 'ar' ? arUi : enUi,
        },
      },
      element,
    ),
  );
}

function makeFix(overrides: Partial<FixLibraryView> = {}): FixLibraryView {
  return {
    id: 'fix-1',
    categorySlug: 'plumbing',
    productType: 'Kitchen tap',
    manufacturer: 'WAN',
    modelKey: 'wan28281gb',
    faultKey: 'Kitchen tap leaking at the spout base',
    symptoms: ['Water drips from the spout base'],
    topics: [],
    locale: 'en',
    content: fixtureContent(),
    riskLevel: 'low',
    trust: 'general_ai',
    uses: 1,
    solved: 2,
    notSolved: 1,
    status: 'active',
    version: 1,
    createdAt: '2026-12-17T00:00:00.000Z',
    updatedAt: '2026-12-17T00:00:00.000Z',
    ...overrides,
  };
}

function makeProject(): ProjectDetailView {
  return {
    id: 'project-1',
    title: 'Fix the kitchen tap',
    goal: 'Replace the leaking kitchen tap cartridge',
    kind: 'repair',
    status: 'ready',
    categorySlug: 'plumbing',
    categoryName: null,
    createdAt: '2026-12-17T00:00:00.000Z',
    updatedAt: '2026-12-17T00:00:00.000Z',
    completedAt: null,
    category: null,
    uploads: [],
  };
}

function makeGuide(
  content: GuideContent,
  overrides: Partial<GuideView> = {},
): GuideView {
  return {
    id: 'guide-1',
    projectId: 'project-1',
    version: 1,
    locale: 'en',
    content,
    riskLevel: 'low',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: '2026-12-17T00:00:00.000Z',
    updatedAt: '2026-12-17T00:00:00.000Z',
    ...overrides,
  };
}

describe('senior fix library fresh UI checks', () => {
  it('renders the fix page content in English with counts, start link and report form', () => {
    const content = fixtureContent();
    content.overview.goal =
      'Tighten {{need:Valve body torque}} and check {{check}}.';
    const html = wrap(
      createElement(FixView, { fix: makeFix({ content }) }),
    );
    expect(html).not.toContain('{{need:');
    expect(html).not.toContain('{{check}}');
    expect(html).toContain(enFixes.page.needValue);
    expect(html).toContain(
      enFixes.page.workedCount.replace('{count}', '2'),
    );
    expect(html).toContain(
      enFixes.page.notHelpedCount.replace('{count}', '1'),
    );
    expect(html).toContain(enFixes.page.startProject);
    expect(html).toContain(enFixes.page.reportButton);
    expect(html).toContain('data-testid="start-project-from-fix"');
    expect(html).toContain('href="/projects/new?text=');
    expect(html).toContain('category=plumbing');
  });

  it('renders the fix page labels in Arabic with direction-safe text', () => {
    const content = fixtureContent();
    content.overview.goal =
      'أدر {{need:Valve body torque}} وتحقق من {{check}}.';
    const html = wrap(
      createElement(FixView, {
        fix: makeFix({
          locale: 'ar',
          productType: 'حنفية مطبخ',
          faultKey: 'تسريب الحنفية في المطبخ',
          symptoms: ['ينقط الماء من الصنبور'],
          content,
        }),
      }),
      'ar',
    );
    expect(html).toContain(arFixes.page.needValue);
    expect(html).toContain(arFixes.page.startProject);
    expect(html).toContain(arFixes.page.reportButton);
    expect(html).not.toContain(enFixes.page.startProject);
    expect(html).not.toContain(enFixes.page.reportButton);
    expect(html).toContain('dir="auto"');
    expect(html).not.toContain('{{');
  });

  it('shows worked and not-helped counts in the reused badge', () => {
    const html = wrap(
      createElement(ReusedBadge, {
        projectId: 'project-1',
        label: 'same_model',
        fixId: 'fix-1',
        solved: 2,
        notSolved: 1,
      }),
    );
    expect(html).toContain(
      enFixes.reused.counts
        .replace('{worked}', '2')
        .replace('{notHelped}', '1'),
    );
    expect(html).not.toContain(enFixes.reused.similarModel);
    expect(html).toContain('href="/fixes/fix-1"');
    expect(html).toContain('data-testid="fresh-guide-button"');
  });

  it('shows the not-yet-confirmed wording when worked is zero even with not-helped votes', () => {
    const html = wrap(
      createElement(ReusedBadge, {
        projectId: 'project-1',
        label: 'same_model',
        solved: 0,
        notSolved: 3,
      }),
    );
    expect(html).toContain(enFixes.reused.notYet);
    expect(html).not.toContain('did not help');
    expect(html).not.toContain('Worked for');
  });

  it('shows the similar-model warning and Arabic reused wording', () => {
    const html = wrap(
      createElement(ReusedBadge, {
        projectId: 'project-1',
        label: 'same_type',
        fixId: 'fix-1',
        solved: 0,
        notSolved: 0,
      }),
      'ar',
    );
    expect(html).toContain(arFixes.reused.notYet);
    expect(html).toContain(arFixes.reused.similarModel);
    expect(html).toContain(arFixes.reused.freshButton);
    expect(html).not.toContain(enFixes.reused.similarModel);
  });

  it('renders the first-guide sharing notice with a link to the profile setting in both languages', () => {
    const english = wrap(
      createElement(FirstGuideNotice, { projectId: 'project-1' }),
    );
    expect(english).toContain(enFixes.reused.firstGuide);
    expect(english).toContain('href="/profile#profile-fixes"');

    const arabic = wrap(
      createElement(FirstGuideNotice, { projectId: 'project-1' }),
      'ar',
    );
    expect(arabic).toContain(arFixes.reused.firstGuide);
    expect(arabic).toContain(arFixes.reused.firstGuideLink);
    expect(arabic).toContain('href="/profile#profile-fixes"');
  });

  it('renders the sharing setting labels and toggle state in both languages', () => {
    const english = wrap(
      createElement(ShareFixesSetting, { initialShareFixes: false }),
    );
    expect(english).toContain(enFixes.share.toggleLabel);
    expect(english).toContain(enFixes.share.toggleHelp);
    expect(english).toContain(enFixes.share.removeButton);
    expect(english).toContain('aria-checked="false"');

    const arabic = wrap(
      createElement(ShareFixesSetting, { initialShareFixes: true }),
      'ar',
    );
    expect(arabic).toContain(arFixes.share.toggleLabel);
    expect(arabic).toContain(arFixes.share.toggleHelp);
    expect(arabic).toContain(arFixes.share.removeButton);
    expect(arabic).toContain('aria-checked="true"');
    expect(arabic).not.toContain(enFixes.share.toggleLabel);
  });

  it('shows the saved fix counts and link in the guide notice slot', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const fixId = await insertFix(db, userId, { solved: 2, notSolved: 1 });
    const element = await GuideNotice({
      project: makeProject(),
      guide: makeGuide(fixtureContent(), {
        checks: {
          reusedFrom: { fixId, label: 'same_model' },
        },
      }),
      showShareFixesNotice: false,
    });
    const html = wrap(element);
    expect(html).toContain('data-testid="guide-notice"');
    expect(html).toContain(
      enFixes.reused.counts
        .replace('{worked}', '2')
        .replace('{notHelped}', '1'),
    );
    expect(html).toContain(`href="/fixes/${fixId}"`);
  });

  it('shows the first-guide sharing notice in the guide notice slot without a reused badge', async () => {
    const element = await GuideNotice({
      project: makeProject(),
      guide: makeGuide(fixtureContent()),
      showShareFixesNotice: true,
    });
    const html = wrap(element);
    expect(html).toContain(enFixes.reused.firstGuide);
    expect(html).toContain('href="/profile#profile-fixes"');
    expect(html).not.toContain('data-testid="reused-badge"');
  });
});
