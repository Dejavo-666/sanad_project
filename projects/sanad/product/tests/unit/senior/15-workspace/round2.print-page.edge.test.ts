import fs from 'node:fs';
import path from 'node:path';
import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FactView } from '@/modules/claims/types';
import {
  guideContentSchema,
  type GuideContent,
  type GuideView,
} from '@/modules/guides/types';

const state = vi.hoisted(() => ({
  guide: null as unknown,
  facts: [] as unknown[],
  project: null as unknown,
  riskLevel: 'low',
}));

vi.mock('next-intl', () => ({
  hasLocale: (locales: readonly string[], locale: string) =>
    locales.includes(locale),
  useLocale: () => 'en',
  useTranslations: (namespace?: string) => {
    return (key: string, values?: Record<string, string | number>): string => {
      let text = namespace ? `${namespace}.${key}` : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    };
  },
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace?: string) => {
    return (key: string, values?: Record<string, string | number>): string => {
      let text = namespace ? `${namespace}.${key}` : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.split(`{${name}}`).join(String(value));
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

vi.mock('@/i18n/routing', () => ({
  routing: { locales: ['en', 'ar'], defaultLocale: 'en' },
}));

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

vi.mock('@/server/auth', () => ({
  requirePageUser: async () => ({ id: 'user-1' }),
}));

vi.mock('@/modules/projects/service', () => ({
  getProject: async () => state.project,
}));

vi.mock('@/modules/guides/service', () => ({
  getGuideState: async () => {
    const guide = state.guide;
    return {
      guide,
      activeGuide: guide,
      latest: guide,
      guides: guide ? [guide] : [],
    };
  },
}));

vi.mock('@/modules/claims/facts', () => ({
  listFacts: async () => state.facts,
}));

vi.mock('@/modules/projects/components/sections/risk', () => ({
  ensureRiskAssessment: async () => ({ level: state.riskLevel, requirements: [] }),
}));

import GuidePrintPage from '@/app/[locale]/(app)/projects/[id]/guide/print/page';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function makeProject(): Record<string, unknown> {
  return {
    id: 'project-1',
    title: 'Fix the kitchen tap',
    goal: 'Replace the leaking kitchen tap cartridge',
    kind: 'repair',
    status: 'ready',
    categorySlug: 'plumbing',
    categoryName: null,
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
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
    riskLevel: 'caution',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
    ...overrides,
  };
}

function makeFact(
  overrides: Partial<FactView> & Pick<FactView, 'id'>,
): FactView {
  return {
    projectId: 'project-1',
    documentId: 'doc-1',
    page: 2,
    name: 'Torque',
    value: '25',
    unit: 'Nm',
    quote: 'Tighten to 25 Nm.',
    trust: 'manufacturer',
    verified: true,
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
    documentTitle: 'Tap service manual',
    documentUrl: null,
    conflict: false,
    conflictWith: [],
    conflictValues: [],
    ...overrides,
    id: overrides.id,
  };
}

async function renderPrintPage(): Promise<string> {
  const element = await GuidePrintPage({
    params: Promise.resolve({ locale: 'en', id: 'project-1' }),
    searchParams: Promise.resolve({}),
  });
  return renderToStaticMarkup(element);
}

describe('senior workspace round 2 print page edge cases', () => {
  beforeEach(() => {
    state.project = makeProject();
    state.facts = [];
    state.riskLevel = 'low';
  });

  it('tells the reader to stop when the job became more dangerous than its guide', async () => {
    state.guide = makeGuide(fixtureContent());
    expect(await renderPrintPage()).not.toContain('guide-risk-raised');
    // "Caution" is no reason to stop, only a higher badge.
    state.riskLevel = 'caution';
    expect(await renderPrintPage()).not.toContain('guide-risk-raised');
    state.riskLevel = 'high';
    expect(await renderPrintPage()).toContain('workspace.riskRaised.high');
    state.riskLevel = 'professional_only';
    const html = await renderPrintPage();
    expect(html).toContain('workspace.riskRaised.professionalOnly');
    expect(html).toContain('risk.professional_only');
  });

  it('resolves fact tokens in the printed step goal instead of showing raw markup', async () => {
    const content = fixtureContent();
    content.steps[0]!.goal = 'Tighten to {{fact:f1}} before moving on.';
    state.guide = makeGuide(content);
    state.facts = [makeFact({ id: 'f1', value: '25', unit: 'Nm' })];

    const html = await renderPrintPage();
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('resolves fact tokens in printed troubleshooting problem titles', async () => {
    const content = fixtureContent();
    content.troubleshooting[0]!.problem = 'Leak at {{fact:f1}}';
    state.guide = makeGuide(content);
    state.facts = [makeFact({ id: 'f1', value: '25', unit: 'Nm' })];

    const html = await renderPrintPage();
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('resolves fact tokens in a printed tool purpose instead of showing raw markup', async () => {
    const content = fixtureContent();
    content.tools[0]!.purpose = 'Tighten to {{fact:f1}} before use.';
    state.guide = makeGuide(content);
    state.facts = [makeFact({ id: 'f1', value: '25', unit: 'Nm' })];

    const html = await renderPrintPage();
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('resolves check markers in a printed material specification instead of showing raw markup', async () => {
    const content = fixtureContent();
    content.materials[0]!.spec = 'Matches the old seat {{check}}.';
    state.guide = makeGuide(content);
    state.facts = [];

    const html = await renderPrintPage();
    expect(html).not.toContain('{{check}}');
    expect(html).toContain('data-testid="check-marker"');
  });
});
