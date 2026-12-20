import fs from 'node:fs';
import path from 'node:path';
import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { checkAcademyContent } from '@/modules/academy/content-checks';
import { InteractiveDiagram } from '@/modules/academy/components/InteractiveDiagram';
import type { DiagramSpec } from '@/lib/diagram-spec';
import enAcademy from '../../../../messages/en/academy.json';
import enUi from '../../../../messages/en/ui.json';
import enVisuals from '../../../../messages/en/visuals.json';

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ refresh: () => undefined }),
  Link: function MockLink() {
    return null;
  },
}));

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

type FixturePractical = {
  id: string;
  field: string;
  level: 1 | 2;
  moduleSlug: string;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  instructions: { en: string[]; ar: string[] };
  requiredPhotos: { en: string[]; ar: string[] };
  markingList: { en: string[]; ar: string[] };
};

type FixtureOptions = {
  field: string;
  level: 1 | 2;
  moduleSlug: string;
  titleEn: string;
  titleAr: string;
};

function writeJson(file: string, value: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function makePractical(
  index: number,
  options: FixtureOptions,
): FixturePractical {
  return {
    id: `practical-fixture-${String.fromCharCode(97 + index)}`,
    field: options.field,
    level: options.level,
    moduleSlug: options.moduleSlug,
    title: {
      en: 'Photograph a closed cover and write a short record',
      ar: 'صوّر غطاءً مغلقًا واكتب سجلًا قصيرًا',
    },
    description: {
      en: 'I want to record what I can see safely in my home from a distance.',
      ar: 'أريد أن أسجّل ما أراه بأمان في بيتي من مسافة.',
    },
    instructions: {
      en: ['Look at the closed cover from a safe distance and write down what you see.'],
      ar: ['انظر إلى الغطاء المغلق من مسافة آمنة وسجّل ما تراه.'],
    },
    requiredPhotos: {
      en: ['A photo of the closed cover from a safe distance'],
      ar: ['صورة للغطاء المغلق من مسافة آمنة'],
    },
    markingList: {
      en: [
        'The cover is clearly photographed.',
        'The notes describe what is visible.',
        'The record confirms nothing was touched.',
      ],
      ar: [
        'الغطاء مصوّر بوضوح.',
        'تصف الملاحظات ما هو ظاهر.',
        'يؤكد السجل عدم لمس أي شيء.',
      ],
    },
  };
}

function makeFixture(
  prefix: string,
  options: FixtureOptions,
): { dir: string; practicals: FixturePractical[] } {
  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', prefix));
  tempDirs.push(dir);
  const practicals = Array.from({ length: 20 }, (_, index) =>
    makePractical(index, options),
  );
  writeJson(path.join(dir, 'courses.json'), {
    version: 1,
    categories: [
      {
        slug: options.field,
        levels: [
          {
            level: options.level,
            modules: [
              {
                slug: options.moduleSlug,
                title: { en: options.titleEn, ar: options.titleAr },
                summary: { en: 'A safe fixture module.', ar: 'وحدة اختبار آمنة.' },
                lessons: [
                  {
                    slug: 'fixture-lesson',
                    title: { en: 'Fixture lesson', ar: 'درس تجريبي' },
                    objectives: [
                      { en: 'First fixture objective', ar: 'الهدف الأول' },
                      { en: 'Second fixture objective', ar: 'الهدف الثاني' },
                    ],
                    requires: [],
                    minutes: 10,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
  writeJson(path.join(dir, 'dangerous-topics.json'), {
    version: 1,
    fields: {},
    modules: [],
  });
  writeJson(path.join(dir, 'practicals.json'), { version: 1, practicals });
  return { dir, practicals };
}

function checkEditedPractical(
  prefix: string,
  options: FixtureOptions,
  edit: (practical: FixturePractical) => void,
): ReturnType<typeof checkAcademyContent> {
  const fixture = makeFixture(prefix, options);
  expect(checkAcademyContent(fixture.dir).ok, `${prefix} baseline`).toBe(true);
  edit(fixture.practicals[0]!);
  writeJson(path.join(fixture.dir, 'practicals.json'), {
    version: 1,
    practicals: fixture.practicals,
  });
  return checkAcademyContent(fixture.dir);
}

const gasOptions: FixtureOptions = {
  field: 'plumbing',
  level: 2,
  moduleSlug: 'plumb-l2-gas-water-heaters',
  titleEn: 'Gas water heaters',
  titleAr: 'سخانات المياه الغازية',
};

function hasObserveAndRecordIssue(
  result: ReturnType<typeof checkAcademyContent>,
): boolean {
  return result.issues.some((issue) => /observe-and-record/i.test(issue.reason));
}

describe('senior academy fix attempt 2 edge cases', () => {
  it('rejects gas practicals that open the gas valve or light the burner in English and Arabic', () => {
    const cases: Array<{
      label: string;
      edit: (practical: FixturePractical) => void;
    }> = [
      {
        label: 'English instructions',
        edit: (practical) => {
          practical.instructions.en[0] =
            'Open the gas valve and light the pilot burner.';
        },
      },
      {
        label: 'Arabic instructions',
        edit: (practical) => {
          practical.instructions.ar[0] =
            'افتح صمام الغاز وأشعل شعلة الموقد.';
        },
      },
    ];
    const missing: string[] = [];
    for (const item of cases) {
      const result = checkEditedPractical(
        'fix-a2-gas-danger-',
        gasOptions,
        item.edit,
      );
      if (result.ok || !hasObserveAndRecordIssue(result)) {
        missing.push(item.label);
      }
    }
    expect(missing).toEqual([]);
  });

  it('accepts observe-only gas wording that explicitly negates opening the valve', () => {
    const cases: Array<{
      label: string;
      edit: (practical: FixturePractical) => void;
    }> = [
      {
        label: 'English negation',
        edit: (practical) => {
          practical.instructions.en[0] =
            'Do not open the gas valve; photograph the closed valve and record its position.';
        },
      },
      {
        label: 'Arabic negation',
        edit: (practical) => {
          practical.instructions.ar[0] =
            'لا تفتح صمام الغاز، صوّره مغلقًا وسجّل موضعه.';
        },
      },
    ];
    const rejected: string[] = [];
    for (const item of cases) {
      const result = checkEditedPractical(
        'fix-a2-gas-negated-',
        gasOptions,
        item.edit,
      );
      if (!result.ok || hasObserveAndRecordIssue(result)) {
        rejected.push(item.label);
      }
    }
    expect(rejected).toEqual([]);
  });

  it('rejects gas practicals that turn the gas valve or heater on', () => {
    const cases: Array<{
      label: string;
      edit: (practical: FixturePractical) => void;
    }> = [
      {
        label: 'turn the gas valve on',
        edit: (practical) => {
          practical.instructions.en[0] =
            'Turn the gas valve on, then look at the pilot flame.';
        },
      },
      {
        label: 'switch the gas heater on',
        edit: (practical) => {
          practical.instructions.en[0] =
            'Switch the gas heater on before taking the photo.';
        },
      },
      {
        label: 'turn on the gas heater',
        edit: (practical) => {
          practical.instructions.en[0] =
            'Turn on the gas heater and photograph the flame.';
        },
      },
      {
        label: 'light the burners (plural)',
        edit: (practical) => {
          practical.instructions.en[0] = 'Light the burners on the hob.';
        },
      },
      {
        label: 'turn the burners on (plural)',
        edit: (practical) => {
          practical.instructions.en[0] = 'Turn the burners on before the photo.';
        },
      },
    ];
    const accepted: string[] = [];
    for (const item of cases) {
      const result = checkEditedPractical(
        'fix-a2-gas-turn-on-',
        gasOptions,
        item.edit,
      );
      if (result.ok || !hasObserveAndRecordIssue(result)) {
        accepted.push(item.label);
      }
    }
    expect(accepted).toEqual([]);
  });

  it('accepts observe-only gas wording that starts or stays open before a gas word', () => {
    const cases: Array<{
      label: string;
      edit: (practical: FixturePractical) => void;
    }> = [
      {
        label: 'start observation at gas meter',
        edit: (practical) => {
          practical.instructions.en[0] =
            'Start your observation at the gas meter and write down the reading.';
        },
      },
      {
        label: 'open cupboard beside gas valve',
        edit: (practical) => {
          practical.requiredPhotos.en[0] =
            'A photo of the open meter cupboard beside the gas valve';
        },
      },
      {
        label: 'open the window, then photograph the heater (Arabic)',
        edit: (practical) => {
          practical.instructions.ar[0] =
            'افتح النافذة للتهوية ثم صوّر السخان من بعيد.';
        },
      },
      {
        label: 'photograph the burners from a distance',
        edit: (practical) => {
          practical.instructions.en[0] = 'Photograph the burners from a distance.';
        },
      },
    ];
    const rejected: string[] = [];
    for (const item of cases) {
      const result = checkEditedPractical(
        'fix-a2-gas-safe-',
        gasOptions,
        item.edit,
      );
      if (!result.ok || hasObserveAndRecordIssue(result)) {
        rejected.push(item.label);
      }
    }
    expect(rejected).toEqual([]);
  });

  it('points each colliding diagram part button at its own note panel via aria-controls', () => {
    const spec: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a:b', label: 'First part', kind: 'source' },
        { id: 'a-b', label: 'Second part', kind: 'outlet' },
      ],
      edges: [{ from: 'a:b', to: 'a-b', kind: 'water' }],
      notes: { 'a:b': 'First note', 'a-b': 'Second note' },
    };
    const Provider = NextIntlClientProvider as unknown as ComponentType<{
      locale: string;
      messages: Record<string, unknown>;
      children?: ReactNode;
    }>;
    const html = renderToStaticMarkup(
      createElement(
        Provider,
        {
          locale: 'en',
          messages: { academy: enAcademy, ui: enUi, visuals: enVisuals },
        },
        createElement(InteractiveDiagram, {
          spec,
          heading: 'Collision diagram',
          locale: 'en',
          seed: 'lesson-1',
          blockKey: 'diagram:0:collision',
        }),
      ),
    );
    const attribute = (tag: string, name: string): string | null => {
      const match = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
      return match?.[1] ?? null;
    };
    const buttons = [...html.matchAll(/<button\b[^>]*>/g)].map(
      (match) => match[0],
    );
    const parts = [
      { id: 'a:b', note: 'First note' },
      { id: 'a-b', note: 'Second note' },
    ];
    const controlsSeen: string[] = [];
    for (const part of parts) {
      const button = buttons.find((tag) =>
        tag.includes(`data-testid="diagram-part-${part.id}"`),
      );
      expect(button, part.id).toBeDefined();
      if (!button) continue;
      const buttonId = attribute(button, 'id');
      const controls = attribute(button, 'aria-controls');
      expect(buttonId, part.id).toBeTruthy();
      expect(controls, part.id).toBeTruthy();
      if (!buttonId || !controls) continue;
      expect(buttonId).not.toBe(controls);
      controlsSeen.push(controls);
      const panelStart = html.indexOf(`id="${controls}"`);
      expect(panelStart, part.id).toBeGreaterThan(-1);
      const panelEnd = html.indexOf('</div>', panelStart);
      const panelHtml = html.slice(panelStart, panelEnd);
      expect(panelHtml).toContain(`data-testid="diagram-note-${part.id}"`);
      expect(panelHtml).toContain(part.note);
    }
    expect(new Set(controlsSeen).size).toBe(parts.length);
  });
});
