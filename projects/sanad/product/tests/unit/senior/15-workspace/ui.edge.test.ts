import fs from 'node:fs';
import path from 'node:path';
import {
  createElement,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FactView } from '@/modules/claims/types';
import { GuideMaterialsPanel } from '@/modules/guides/components/GuideMaterialsPanel';
import { GuideSectionClient } from '@/modules/guides/components/GuideSectionClient';
import { GuideText } from '@/modules/guides/components/GuideText';
import { GuideToolsPanel } from '@/modules/guides/components/GuideToolsPanel';
import { StepWorkspace } from '@/modules/guides/components/StepWorkspace';
import { FinishPanel } from '@/modules/guides/components/slots/FinishPanel';
import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
import { StepAssistant } from '@/modules/guides/components/slots/StepAssistant';
import { StepVisuals } from '@/modules/guides/components/slots/StepVisuals';
import type {
  ChecklistItemView,
  GuideProgressView,
  StepProgressView,
} from '@/modules/guides/progress';
import {
  guideContentSchema,
  normalizeGuideStepKind,
  type GuideContent,
  type GuideView,
} from '@/modules/guides/types';
import type { ProjectDetailView } from '@/modules/projects/types';

const speakCapture = vi.hoisted(() => ({ texts: [] as string[] }));

vi.mock('next-intl', () => ({
  useTranslations: (namespace?: string) => {
    return (key: string, values?: Record<string, string | number>): string => {
      if (namespace === 'workspace') {
        if (key === 'tools.missingEssential') {
          return `missing-essential:${values?.count ?? ''}`;
        }
        if (key === 'steps.stepProgress') {
          return `Step ${values?.current ?? ''} of ${values?.total ?? ''}`;
        }
        if (key === 'continueAtStep') {
          return `Continue at step ${values?.step ?? ''}`;
        }
        if (key === 'versionLabel') {
          return `Version ${values?.version ?? ''}`;
        }
        if (key === 'openVersion') {
          return `Open version ${values?.version ?? ''}`;
        }
      }
      let text = namespace ? `${namespace}.${key}` : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    };
  },
  useLocale: () => 'en',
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

vi.mock('@/modules/expert/components/SpeakButton', async () => {
  const { createElement: mockCreateElement } = await import('react');
  return {
    SpeakButton: function MockSpeakButton({
      text,
      locale,
    }: {
      text: string;
      locale: string;
    }) {
      speakCapture.texts.push(text);
      return mockCreateElement(
        'button',
        { 'data-testid': 'mock-speak-button', 'data-locale': locale },
        'Speak',
      );
    },
  };
});

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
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

function makeProgress(
  guide: GuideView,
  overrides: Partial<GuideProgressView> = {},
): GuideProgressView {
  const steps: StepProgressView[] = guide.content.steps.map((step, index) => ({
    stepKey: step.key,
    key: step.key,
    index,
    title: step.title,
    kind: step.kind ?? null,
    isMakeSafe: normalizeGuideStepKind(step.kind) === 'make_safe',
    status: 'todo',
    note: null,
    completedAt: null,
    updatedAt: null,
    doneWhenChecked: false,
    photos: [],
    isOpen: true,
  }));
  const statuses: Record<string, StepProgressView['status']> = {};
  const byStepKey: Record<string, StepProgressView> = {};
  for (const step of steps) {
    statuses[step.stepKey] = step.status;
    byStepKey[step.stepKey] = step;
  }
  const firstStep = steps[0] ?? null;
  return {
    projectId: 'project-1',
    guideId: guide.id,
    guideVersion: guide.version,
    riskLevel: guide.riskLevel,
    started: false,
    steps,
    items: steps,
    byStepKey,
    statuses,
    checklist: [],
    photos: [],
    currentStepKey: firstStep?.stepKey ?? null,
    currentStepIndex: firstStep ? 0 : -1,
    continueStepKey: firstStep?.stepKey ?? null,
    continueStepIndex: firstStep ? 0 : -1,
    doneCount: 0,
    completedCount: 0,
    totalCount: steps.length,
    total: steps.length,
    percent: 0,
    progress: 0,
    updatedAt: null,
    ...overrides,
  };
}

function makeChecklistItem(
  overrides: Partial<ChecklistItemView> &
    Pick<ChecklistItemView, 'kind' | 'itemKey'>,
): ChecklistItemView {
  return {
    id: `${overrides.kind}-${overrides.itemKey}`,
    projectId: 'project-1',
    guideId: 'guide-1',
    checked: false,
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

function renderStep(
  content: GuideContent,
  options: {
    riskLevel?: GuideView['riskLevel'];
    stepKey?: string;
    facts?: readonly FactView[];
    checklist?: readonly ChecklistItemView[];
    safetyItems?: readonly { itemKey: string; label: string }[];
    readOnly?: boolean;
    visualsSlot?: ReactNode;
    assistantSlot?: ReactNode;
  } = {},
): string {
  const project = makeProject();
  const guide = makeGuide(content, {
    riskLevel: options.riskLevel ?? 'caution',
  });
  const stepKey = options.stepKey ?? content.steps[0]!.key;
  return renderToStaticMarkup(
    createElement(StepWorkspace, {
      project,
      guide,
      stepKey,
      locale: 'en',
      country: 'JO',
      facts: options.facts ?? [],
      initialProgress: makeProgress(guide),
      initialChecklist: options.checklist ?? [],
      safetyItems: options.safetyItems ?? [],
      readOnly: options.readOnly ?? false,
      visualsSlot: options.visualsSlot,
      assistantSlot: options.assistantSlot,
    }),
  );
}

function elementTag(html: string, testId: string): string {
  const pattern = new RegExp(`<[^>]*data-testid="${testId}"[^>]*>`);
  const match = pattern.exec(html);
  if (!match) {
    throw new Error(`Element with data-testid="${testId}" was not rendered.`);
  }
  return match[0];
}

function hasDisabledAttribute(tag: string): boolean {
  return /\sdisabled(?:="")?(?=[\s/>])/.test(tag);
}

describe('senior workspace UI edge cases', () => {
  beforeEach(() => {
    speakCapture.texts.length = 0;
  });

  it('renders fact tokens in the step goal as FactChip instead of raw markup', () => {
    const content = fixtureContent();
    content.steps[0]!.goal = 'Tighten to {{fact:f1}} before moving on.';
    const html = renderStep(content, {
      facts: [makeFact({ id: 'f1', value: '25', unit: 'Nm' })],
    });
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('speaks resolved fact values instead of raw fact tokens', () => {
    const content = fixtureContent();
    content.steps[0]!.instructions[0] =
      'Tighten to {{fact:f1}} and check the joint.';
    renderStep(content, {
      facts: [makeFact({ id: 'f1', value: '25', unit: 'Nm' })],
    });
    const spoken = speakCapture.texts.at(-1) ?? '';
    expect(spoken).not.toContain('{{fact:');
    expect(spoken).toContain('25 Nm');
  });

  it('shows the essential-tools notice on step 1 in a high-risk guide for missing non-safety tools', () => {
    const content = fixtureContent();
    const html = renderStep(content, {
      riskLevel: 'high',
      safetyItems: [{ itemKey: 'safety:test:0', label: 'Wear eye protection' }],
      checklist: [
        makeChecklistItem({
          kind: 'safety',
          itemKey: 'safety:test:0',
          guideId: null,
          checked: true,
        }),
      ],
    });
    expect(html).toContain('data-testid="continue-anyway"');
    expect(html).toContain('workspace.step.essentialMissingTitle');
  });

  it('blocks finishing step 1 in a high-risk guide until safety equipment is ticked', () => {
    const content = fixtureContent();
    content.tools.push({
      key: 'safety_glasses',
      name: 'Safety glasses',
      group: 'safety',
      purpose: 'Protect the eyes',
      why: '',
      alternatives: [],
      buyingTips: '',
    });
    const safetyItems = [
      { itemKey: 'safety:test:0', label: 'Read the safety note' },
    ];
    const baseChecklist = [
      makeChecklistItem({
        kind: 'safety',
        itemKey: 'safety:test:0',
        guideId: null,
        checked: true,
      }),
      makeChecklistItem({
        kind: 'inspection',
        itemKey: content.steps[0]!.key,
        guideId: 'guide-1',
        checked: true,
      }),
    ];

    const blocked = renderStep(content, {
      riskLevel: 'high',
      safetyItems,
      checklist: baseChecklist,
    });
    expect(
      hasDisabledAttribute(elementTag(blocked, 'step-next-button')),
    ).toBe(true);

    const ready = renderStep(content, {
      riskLevel: 'high',
      safetyItems,
      checklist: [
        ...baseChecklist,
        makeChecklistItem({
          kind: 'tool',
          itemKey: 'safety_glasses',
          guideId: 'guide-1',
          checked: true,
        }),
      ],
    });
    expect(
      hasDisabledAttribute(elementTag(ready, 'step-next-button')),
    ).toBe(false);
  });

  it('renders warnings before instructions with 18px numbered instruction lines', () => {
    const html = renderStep(fixtureContent());
    const warningsPosition = html.indexOf('data-testid="step-warnings"');
    const instructionsPosition = html.indexOf(
      'data-testid="step-instructions"',
    );
    expect(warningsPosition).toBeGreaterThanOrEqual(0);
    expect(instructionsPosition).toBeGreaterThan(warningsPosition);
    expect(html).toContain('Step 1 of 4');
    expect(html).toContain('font-size:18px');
    expect(html).toContain('list-decimal');
  });

  it('renders an old guide step read-only without note or upload inputs', () => {
    const html = renderStep(fixtureContent(), { readOnly: true });
    expect(html).toContain('workspace.readOnlyStep');
    expect(html).not.toContain('data-testid="step-note"');
    expect(html).not.toContain('data-testid="upload-file-input"');
    expect(hasDisabledAttribute(elementTag(html, 'step-next-button'))).toBe(
      true,
    );
  });

  it('renders step tools, materials, done-when checkbox and fixed bottom bar actions', () => {
    const html = renderStep(fixtureContent());
    expect(html).toContain('data-testid="step-tools"');
    expect(html).toContain('data-testid="step-materials"');
    expect(html).toContain('data-testid="done-when-checkbox"');
    expect(html).toContain('data-testid="step-bottom-bar"');
    expect(html).toContain('data-testid="step-back-button"');
    expect(html).toContain('data-testid="step-next-button"');
    expect(html).toContain('data-testid="stop-button"');
  });

  it('renders the visuals and assistant slot children when provided', () => {
    const html = renderStep(fixtureContent(), {
      visualsSlot: createElement(
        'div',
        { 'data-testid': 'test-visuals-slot' },
        'visuals content',
      ),
      assistantSlot: createElement(
        'div',
        { 'data-testid': 'test-assistant-slot' },
        'assistant content',
      ),
    });
    expect(html).toContain('data-testid="test-visuals-slot"');
    expect(html).toContain('data-testid="test-assistant-slot"');
  });

  it('shows sources for a step from its fact tokens', () => {
    const content = fixtureContent();
    content.steps[0]!.instructions[0] = 'Use {{fact:f1}}.';
    content.steps[0]!.factIds = ['f1'];
    content.sources = [
      {
        documentId: 'doc-1',
        title: 'Tap service manual',
        pages: '2',
        trust: 'manufacturer',
      },
    ];
    const html = renderStep(content, {
      facts: [
        makeFact({
          id: 'f1',
          documentId: 'doc-1',
          documentTitle: 'Tap service manual',
          page: 2,
          trust: 'manufacturer',
        }),
      ],
    });
    expect(html).toContain('data-testid="step-sources"');
    expect(html).toContain('Tap service manual');
    expect(html).toContain('ui.trust.manufacturer');
  });

  it('renders fact chips and check markers through GuideText and escapes HTML', () => {
    const html = renderToStaticMarkup(
      createElement(GuideText, {
        text: '<script>alert(1)</script> Tighten to {{fact:f1}} and {{check}}.',
        facts: [makeFact({ id: 'f1', value: '25', unit: 'Nm' })],
      }),
    );
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
    expect(html).toContain('data-testid="check-marker"');
    expect(html).toContain('claims.checkManual');
  });

  it('groups tools, shows the missing essential count and renders tool details', () => {
    const content = fixtureContent();
    const props = {
      projectId: 'project-1',
      guideId: 'guide-1',
      tools: content.tools,
      initialChecklist: [] as ChecklistItemView[],
    };
    const html = renderToStaticMarkup(
      createElement(GuideToolsPanel, props),
    );
    expect(html).toContain('data-testid="guide-tools"');
    expect(html).toContain('workspace.toolGroups.essential');
    expect(html).toContain('data-testid="tool-check-adjustable_spanner"');
    expect(html).toContain('missing-essential:2');
    expect(html).toContain('workspace.tools.details');
    expect(html).toContain('smooth jaws');

    const withOneTicked = renderToStaticMarkup(
      createElement(GuideToolsPanel, {
        ...props,
        initialChecklist: [
          makeChecklistItem({
            kind: 'tool',
            itemKey: 'adjustable_spanner',
            checked: true,
          }),
        ],
      }),
    );
    expect(withOneTicked).toContain('missing-essential:1');
  });

  it('renders material quantities, units, specifications and compatibility with read-only ticks', () => {
    const content = fixtureContent();
    const html = renderToStaticMarkup(
      createElement(GuideMaterialsPanel, {
        projectId: 'project-1',
        guideId: 'guide-1',
        materials: content.materials,
        initialChecklist: [
          makeChecklistItem({
            kind: 'material',
            itemKey: 'replacement_cartridge',
            checked: true,
          }),
        ],
        readOnly: true,
      }),
    );
    expect(html).toContain('data-testid="guide-materials"');
    expect(html).toContain('Replacement tap cartridge');
    expect(html).toContain('Must match the old cartridge body');
    expect(html).toContain('data-testid="material-check-replacement_cartridge"');
    expect(html).toContain('data-testid="copy-shopping-list"');
    expect(
      hasDisabledAttribute(
        elementTag(html, 'material-check-replacement_cartridge'),
      ),
    ).toBe(true);
  });

  it('shows missing-item links and a disabled create button until the guide can be made', () => {
    const html = renderToStaticMarkup(
      createElement(GuideSectionClient, {
        projectId: 'project-1',
        locale: 'en',
        missing: [
          {
            key: 'product',
            href: '/en/projects/project-1#project-identification',
          },
          {
            key: 'manual',
            href: '/en/projects/project-1#project-manuals',
          },
          {
            key: 'safetyCheck',
            href: '/en/projects/project-1#project-safety',
          },
        ],
        canCreate: false,
        aiAvailable: true,
        aiReason: null,
        activeGuide: null,
        latestFailed: null,
        guides: [],
      }),
    );
    expect(html).toContain('data-testid="guide-missing-product"');
    expect(html).toContain(
      'href="/en/projects/project-1#project-identification"',
    );
    expect(html).toContain('data-testid="guide-missing-manual"');
    expect(html).toContain('data-testid="guide-missing-safetyCheck"');
    expect(
      hasDisabledAttribute(elementTag(html, 'guide-create-button')),
    ).toBe(true);
    expect(html).toContain('workspace.missingTitle');
  });

  it('shows the AI budget message and disables creation when the budget is used up', () => {
    const html = renderToStaticMarkup(
      createElement(GuideSectionClient, {
        projectId: 'project-1',
        locale: 'ar',
        missing: [],
        canCreate: true,
        aiAvailable: false,
        aiReason: 'budget_reached',
        activeGuide: null,
        latestFailed: null,
        guides: [],
      }),
    );
    expect(html).toContain('workspace.aiBudget');
    expect(
      hasDisabledAttribute(elementTag(html, 'guide-create-button')),
    ).toBe(true);
  });

  it('shows Continue at step N, version links and print link for an active guide', () => {
    const html = renderToStaticMarkup(
      createElement(GuideSectionClient, {
        projectId: 'project-1',
        locale: 'en',
        missing: [],
        canCreate: true,
        aiAvailable: true,
        aiReason: null,
        activeGuide: {
          id: 'g2',
          version: 2,
          riskLevel: 'caution',
          trust: 'general_ai',
          goal: 'Fix the kitchen tap',
          stepCount: 4,
          started: true,
          continueStepKey: 'fit_cartridge',
          continueStepNumber: 3,
        },
        latestFailed: null,
        guides: [
          {
            id: 'g2',
            version: 2,
            status: 'ready',
            riskLevel: 'caution',
            createdAt: '2026-12-16T00:02:00.000Z',
            isActive: true,
          },
          {
            id: 'g1',
            version: 1,
            status: 'ready',
            riskLevel: 'caution',
            createdAt: '2026-12-16T00:01:00.000Z',
            isActive: false,
          },
        ],
      }),
    );
    expect(html).toContain('data-testid="guide-summary"');
    expect(html).toContain('Continue at step 3');
    expect(html).toContain(
      'href="/projects/project-1/guide/step/fit_cartridge"',
    );
    expect(html).toContain('href="/projects/project-1/guide?guideId=g1"');
    expect(html).toContain('data-testid="guide-new-version-button"');
    expect(html).toContain('data-testid="guide-print-link"');
  });

  it('returns null from the four workspace slots for the next tasks', async () => {
    const project = makeProject();
    const guide = makeGuide(fixtureContent());
    expect(
      await StepVisuals({
        project,
        guide,
        stepKey: guide.content.steps[0]!.key,
      }),
    ).toBeNull();
    expect(
      await StepAssistant({
        project,
        guide,
        stepKey: guide.content.steps[0]!.key,
      }),
    ).toBeNull();
    expect(await FinishPanel({ project, guide })).toBeNull();
    expect(await GuideNotice({ project, guide })).toBeNull();
  });

  it('renders fact tokens in the step title as FactChip instead of raw markup', () => {
    const content = fixtureContent();
    content.steps[0]!.title = 'Tighten to {{fact:f1}} safely';
    const html = renderStep(content, {
      facts: [makeFact({ id: 'f1', value: '25', unit: 'Nm' })],
    });
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('renders fact tokens in a problem sign as FactChip instead of raw markup', () => {
    const content = fixtureContent();
    content.steps[0]!.problems[0]!.sign = 'Leak at {{fact:f1}}';
    const html = renderStep(content, {
      facts: [makeFact({ id: 'f1', value: '25', unit: 'Nm' })],
    });
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('switches off making a new version and explains why when AI is unavailable', () => {
    const html = renderToStaticMarkup(
      createElement(GuideSectionClient, {
        projectId: 'project-1',
        locale: 'en',
        missing: [],
        canCreate: true,
        aiAvailable: false,
        aiReason: 'budget_reached',
        activeGuide: {
          id: 'g2',
          version: 2,
          riskLevel: 'caution',
          trust: 'general_ai',
          goal: 'Fix the kitchen tap',
          stepCount: 4,
          started: true,
          continueStepKey: 'fit_cartridge',
          continueStepNumber: 3,
        },
        latestFailed: null,
        guides: [
          {
            id: 'g2',
            version: 2,
            status: 'ready',
            riskLevel: 'caution',
            createdAt: '2026-12-16T00:02:00.000Z',
            isActive: true,
          },
        ],
      }),
    );
    expect(html).toContain('workspace.aiBudget');
    expect(
      hasDisabledAttribute(elementTag(html, 'guide-new-version-button')),
    ).toBe(true);
  });

  it('renders check markers in a tool purpose instead of raw markup', () => {
    const content = fixtureContent();
    content.tools[0]!.purpose = 'Loosen the retaining nut {{check}}.';
    const html = renderToStaticMarkup(
      createElement(GuideToolsPanel, {
        projectId: 'project-1',
        guideId: 'guide-1',
        tools: content.tools,
        initialChecklist: [],
      }),
    );
    expect(html).not.toContain('{{check}}');
    expect(html).toContain('data-testid="check-marker"');
  });

  it('renders check markers in a material specification instead of raw markup', () => {
    const content = fixtureContent();
    content.materials[0]!.spec = 'Matches the old seat {{check}}.';
    const html = renderToStaticMarkup(
      createElement(GuideMaterialsPanel, {
        projectId: 'project-1',
        guideId: 'guide-1',
        materials: content.materials,
        initialChecklist: [],
      }),
    );
    expect(html).not.toContain('{{check}}');
    expect(html).toContain('data-testid="check-marker"');
  });

  it('renders fact tokens in a step tool purpose as FactChip instead of raw markup', () => {
    const content = fixtureContent();
    content.tools[0]!.purpose = 'Tighten to {{fact:f1}} before use.';
    const html = renderStep(content, {
      facts: [makeFact({ id: 'f1', value: '25', unit: 'Nm' })],
    });
    expect(html).not.toContain('{{fact:f1}}');
    expect(html).toContain('data-testid="fact-chip"');
    expect(html).toContain('25 Nm');
  });

  it('renders check markers in a step material specification instead of raw markup', () => {
    const content = fixtureContent();
    content.materials[1]!.spec = 'Clean cloth rated {{check}}.';
    const html = renderStep(content);
    expect(html).not.toContain('{{check}}');
    expect(html).toContain('data-testid="check-marker"');
  });

  it('renders check markers in the active guide summary goal instead of raw markup', () => {
    const html = renderToStaticMarkup(
      createElement(GuideSectionClient, {
        projectId: 'project-1',
        locale: 'en',
        missing: [],
        canCreate: true,
        aiAvailable: true,
        aiReason: null,
        activeGuide: {
          id: 'g2',
          version: 2,
          riskLevel: 'caution',
          trust: 'general_ai',
          goal: 'Fix the kitchen tap {{check}}',
          stepCount: 4,
          started: true,
          continueStepKey: 'fit_cartridge',
          continueStepNumber: 3,
        },
        latestFailed: null,
        guides: [],
      }),
    );
    expect(html).not.toContain('{{check}}');
    expect(html).toContain('data-testid="check-marker"');
  });
});
