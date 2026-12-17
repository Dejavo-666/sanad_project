import fs from 'node:fs';
import path from 'node:path';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  guideContentSchema,
  type GuideContent,
} from '@/modules/guides/types';
import type { ProjectDetailView } from '@/modules/projects/types';

const safety = vi.hoisted(() => ({
  assessRisk: vi.fn(),
  getRisk: vi.fn(),
  getSafetyChecklist: vi.fn(),
}));

vi.mock('@/modules/safety/service', () => safety);

const sharedRisk = vi.hoisted(() => ({
  ensureRiskAssessment: vi.fn(),
}));

vi.mock('@/modules/projects/components/sections/risk', () => sharedRisk);

const pageData = vi.hoisted(() => ({
  documents: [] as unknown[],
}));

vi.mock('next-intl', async () => ({
  ...(await import('../stubs/next-intl')),
  hasLocale: (locales: readonly string[], locale: string) =>
    locales.includes(locale),
}));

vi.mock('next-intl/server', () => ({
  getLocale: async () => 'en',
  getTranslations: async (namespace?: string) => (key: string) =>
    namespace ? `${namespace}.${key}` : key,
}));

vi.mock('@/server/auth', () => ({
  getSessionUser: async () => ({ id: 'user-1' }),
}));

vi.mock('@/modules/identification/service', () => ({
  getConfirmedProduct: async () => null,
}));

vi.mock('@/modules/manual-search/service', () => ({
  getUsableDocuments: async () => pageData.documents,
}));

vi.mock('@/modules/claims/facts', () => ({
  listFacts: async () => [],
}));

vi.mock('@/modules/guides/service', () => ({
  getGuideState: async () => ({ activeGuide: null, latest: null, guides: [] }),
}));

vi.mock('@/modules/guides/progress', () => ({
  getProgress: async () => null,
}));

vi.mock('@/server/ai', () => ({
  aiStatus: () => ({ available: true, reason: null }),
}));

vi.mock('@/modules/guides/components/GuideSectionClient', () => ({
  GuideSectionClient: () => null,
}));

function makeProject(): ProjectDetailView {
  return {
    id: 'project-1',
    title: 'Fix the brakes',
    goal: 'Replace the worn front brake pads on my car',
    kind: 'repair',
    status: 'ready',
    categorySlug: 'automotive',
    categoryName: null,
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
    completedAt: null,
    category: null,
    uploads: [],
  };
}

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

type GuideSectionElement = ReactElement<{
  children: ReactElement<{ missing: { key: string }[]; canCreate: boolean }>;
}>;

describe('GuideSection on the project page', () => {
  beforeEach(() => {
    safety.assessRisk.mockReset();
    safety.getRisk.mockReset();
    safety.getSafetyChecklist.mockReset();
    sharedRisk.ensureRiskAssessment.mockReset();
    pageData.documents = [];
  });

  it('gets the risk only through the shared ensureRiskAssessment helper, never assessRisk', async () => {
    sharedRisk.ensureRiskAssessment.mockResolvedValue({ level: 'low' });
    safety.getSafetyChecklist.mockResolvedValue([]);
    const { GuideSection } = await import(
      '@/modules/projects/components/sections/GuideSection'
    );
    const project = makeProject();

    const element = (await GuideSection({ project })) as GuideSectionElement;

    expect(sharedRisk.ensureRiskAssessment).toHaveBeenCalledTimes(1);
    expect(sharedRisk.ensureRiskAssessment).toHaveBeenCalledWith(project);
    expect(safety.assessRisk).not.toHaveBeenCalled();
    expect(safety.getRisk).not.toHaveBeenCalled();
    expect(safety.getSafetyChecklist).not.toHaveBeenCalled();
    const client = element.props.children;
    expect(client.props.missing.map((item) => item.key)).not.toContain(
      'safetyCheck',
    );
  });

  it('lets a ready project create its guide on the first visit (risk made by the shared helper)', async () => {
    sharedRisk.ensureRiskAssessment.mockResolvedValue({ level: 'medium' });
    pageData.documents = [{ id: 'doc-1' }];
    const { GuideSection } = await import(
      '@/modules/projects/components/sections/GuideSection'
    );
    const project: ProjectDetailView = { ...makeProject(), kind: 'build' };

    const element = (await GuideSection({ project })) as GuideSectionElement;

    const client = element.props.children;
    expect(client.props.missing).toEqual([]);
    expect(client.props.canCreate).toBe(true);
    expect(safety.assessRisk).not.toHaveBeenCalled();
  });

  it('still waits for the safety boxes when the shared helper finds a high risk', async () => {
    sharedRisk.ensureRiskAssessment.mockResolvedValue({ level: 'high' });
    safety.getSafetyChecklist.mockResolvedValue([
      { key: 'gloves', checked: false },
    ]);
    pageData.documents = [{ id: 'doc-1' }];
    const { GuideSection } = await import(
      '@/modules/projects/components/sections/GuideSection'
    );
    const project: ProjectDetailView = { ...makeProject(), kind: 'build' };

    const element = (await GuideSection({ project })) as GuideSectionElement;

    const client = element.props.children;
    expect(client.props.missing.map((item) => item.key)).toEqual([
      'safetyConfirm',
    ]);
    expect(client.props.canCreate).toBe(false);
    expect(safety.assessRisk).not.toHaveBeenCalled();
  });

  it('shows the safety check as missing when the shared helper fails', async () => {
    sharedRisk.ensureRiskAssessment.mockRejectedValue(new Error('db down'));
    const { GuideSection } = await import(
      '@/modules/projects/components/sections/GuideSection'
    );

    const element = (await GuideSection({
      project: makeProject(),
    })) as GuideSectionElement;

    const client = element.props.children;
    expect(client.props.missing.map((item) => item.key)).toContain(
      'safetyCheck',
    );
    expect(client.props.canCreate).toBe(false);
    expect(safety.assessRisk).not.toHaveBeenCalled();
  });

  it('never calls assessRisk directly in GuideSection.tsx', () => {
    const source = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/modules/projects/components/sections/GuideSection.tsx',
      ),
      'utf8',
    );
    expect(source).not.toMatch(/assessRisk/);
    expect(source).toMatch(/ensureRiskAssessment\(project\)/);
  });
});

describe('ensureRiskAssessment (shared by SafetySection and GuideSection)', () => {
  beforeEach(() => {
    safety.assessRisk.mockReset();
    safety.getRisk.mockReset();
  });

  it('returns the stored risk without assessing again', async () => {
    const { ensureRiskAssessment } = await vi.importActual<
      typeof import('@/modules/projects/components/sections/risk')
    >('@/modules/projects/components/sections/risk');
    safety.getRisk.mockResolvedValue({ level: 'low' });

    await expect(ensureRiskAssessment(makeProject())).resolves.toEqual({
      level: 'low',
    });
    expect(safety.getRisk).toHaveBeenCalledWith('project-1');
    expect(safety.assessRisk).not.toHaveBeenCalled();
  });

  it('assesses once when no risk is stored yet', async () => {
    const { ensureRiskAssessment } = await vi.importActual<
      typeof import('@/modules/projects/components/sections/risk')
    >('@/modules/projects/components/sections/risk');
    safety.getRisk.mockResolvedValue(null);
    safety.assessRisk.mockResolvedValue({ level: 'high' });
    const project = makeProject();

    await expect(ensureRiskAssessment(project)).resolves.toEqual({
      level: 'high',
    });
    expect(safety.assessRisk).toHaveBeenCalledTimes(1);
    expect(safety.assessRisk).toHaveBeenCalledWith(project, null, null);
  });

  it('is what SafetySection uses too', () => {
    const source = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/modules/projects/components/sections/SafetySection.tsx',
      ),
      'utf8',
    );
    expect(source).not.toMatch(/assessRisk|getRisk/);
    expect(source).toMatch(/ensureRiskAssessment\(project\)/);
  });
});

describe('finishing a step after an open make-safe step', () => {
  it('refuses with the make-safe message instead of the "finish anyway" dialog', async () => {
    const { finishStepCheck, findOpenEarlierSteps } = await import(
      '@/modules/guides/components/StepWorkspace'
    );
    const content = fixtureContent();
    expect(content.steps[0]!.kind).toBe('make_safe');
    const progress = content.steps.map((step) => ({
      stepKey: step.key,
      status: 'todo',
    }));

    expect(finishStepCheck(content.steps, progress, 1)).toBe('make_safe_open');
    const firstMakeSafe = findOpenEarlierSteps(content.steps, progress, 2).find(
      (item) => item.makeSafe,
    );
    expect(firstMakeSafe?.index).toBe(0);
    expect(firstMakeSafe?.step.key).toBe(content.steps[0]!.key);
  });

  it('still asks for confirmation when only ordinary earlier steps are open', async () => {
    const { finishStepCheck } = await import(
      '@/modules/guides/components/StepWorkspace'
    );
    const content = fixtureContent();
    const progress = content.steps.map((step, index) => ({
      stepKey: step.key,
      status: index === 0 ? 'done' : 'todo',
    }));
    expect(finishStepCheck(content.steps, progress, 2)).toBe(
      'confirm_earlier_open',
    );
    expect(finishStepCheck(content.steps, progress, 1)).toBe('ok');
    expect(finishStepCheck(content.steps, progress, 0)).toBe('ok');
  });

  it('maps the server 409 codes to the make-safe and earlier-open messages', async () => {
    const { progressConflictMessageKey } = await import(
      '@/modules/guides/components/StepWorkspace'
    );
    expect(
      progressConflictMessageKey({
        error: {
          code: 'conflict',
          message: 'This change conflicts with existing data.',
          details: { code: 'make_safe_step_open' },
        },
      }),
    ).toBe('errors.makeSafeSkip');
    expect(
      progressConflictMessageKey({
        error: { code: 'conflict', details: { code: 'earlier_steps_open' } },
      }),
    ).toBe('errors.earlierOpen');
    expect(
      progressConflictMessageKey({ error: { code: 'conflict' } }),
    ).toBeNull();
    expect(progressConflictMessageKey(null)).toBeNull();
  });
});
