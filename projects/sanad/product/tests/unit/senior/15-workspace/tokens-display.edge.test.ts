import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  collectManualCheckValues,
  selectGuideFromState,
} from '@/modules/guides/display';
import { resolveTokens } from '@/modules/guides/tokens';
import {
  guideContentSchema,
  type GuideContent,
  type GuideFactTokenView,
  type GuideView,
} from '@/modules/guides/types';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function makeFact(
  overrides: Partial<GuideFactTokenView> & Pick<GuideFactTokenView, 'id'>,
): GuideFactTokenView {
  return {
    name: 'Torque',
    value: '25',
    unit: 'Nm',
    trust: 'manufacturer',
    verified: true,
    ...overrides,
  };
}

function makeGuide(
  id: string,
  version: number,
  overrides: Partial<GuideView> = {},
): GuideView {
  const content = fixtureContent();
  return {
    id,
    projectId: 'project-1',
    version,
    locale: 'en',
    content,
    riskLevel: 'caution',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: `2026-12-16T00:0${version}:00.000Z`,
    updatedAt: `2026-12-16T00:0${version}:00.000Z`,
    ...overrides,
  };
}

describe('senior workspace token resolution edge cases', () => {
  it('resolves spaced and case-insensitive fact tokens with values and units', () => {
    const facts: GuideFactTokenView[] = [
      makeFact({ id: 'f1', value: '25', unit: 'Nm' }),
      makeFact({ id: 'f2', value: 0, unit: null }),
      makeFact({ id: 'f3', value: '٢٣٠', unit: 'فولت' }),
    ];
    const parts = resolveTokens(
      'Use {{ fact : f1 }} and {{FACT:f2}} and {{fact:f3}}.',
      facts,
    );
    expect(parts.map((part) => part.type)).toEqual([
      'text',
      'fact',
      'text',
      'fact',
      'text',
      'fact',
      'text',
    ]);
    expect(parts[1]).toMatchObject({
      type: 'fact',
      factId: 'f1',
      text: '25 Nm',
      token: '{{fact:f1}}',
      unit: 'Nm',
      value: '25',
    });
    expect(parts[3]).toMatchObject({
      type: 'fact',
      factId: 'f2',
      text: '0',
      value: '0',
      unit: '',
    });
    expect(parts[5]).toMatchObject({
      type: 'fact',
      factId: 'f3',
      text: '٢٣٠ فولت',
    });
  });

  it('resolves repeated and adjacent fact and check tokens without empty text parts', () => {
    const facts = [makeFact({ id: 'f1' })];
    const parts = resolveTokens(
      '{{fact:f1}}{{fact:f1}}{{ check }}',
      facts,
    );
    expect(parts.map((part) => part.type)).toEqual(['fact', 'fact', 'check']);
    expect(parts[2]).toMatchObject({
      type: 'check',
      reason: 'check_marker',
      text: '{{check}}',
    });
  });

  it('replaces unknown or empty fact ids with a check marker', () => {
    const unknown = resolveTokens('Use {{fact:missing}} here.', []);
    expect(unknown.map((part) => part.type)).toEqual([
      'text',
      'check',
      'text',
    ]);
    expect(unknown[1]).toMatchObject({
      type: 'check',
      reason: 'unknown_fact',
      factId: 'missing',
      text: '{{check}}',
    });

    const empty = resolveTokens('Use {{fact:}} here.', []);
    expect(empty[1]).toMatchObject({
      type: 'check',
      reason: 'unknown_fact',
      factId: '',
      text: '{{check}}',
    });
  });

  it('keeps non-fact tokens and malformed braces as plain text', () => {
    const text = 'Keep {{unknown}}, {{}} and {{fact:unclosed here.';
    const parts = resolveTokens(text, []);
    expect(parts.every((part) => part.type === 'text')).toBe(true);
    expect(
      parts
        .map((part) => (part.type === 'text' ? part.text : ''))
        .join(''),
    ).toBe(text);
  });

  it('handles empty, whitespace-only and 100,000 character text', () => {
    expect(resolveTokens('', [])).toEqual([]);
    expect(resolveTokens('   ', [])).toEqual([
      { type: 'text', kind: 'text', text: '   ' },
    ]);

    const prefix = 'x'.repeat(100_000);
    const parts = resolveTokens(`${prefix}{{fact:f1}}`, [
      makeFact({ id: 'f1' }),
    ]);
    expect(parts).toHaveLength(2);
    expect(parts[0]?.type).toBe('text');
    if (parts[0]?.type === 'text') {
      expect(parts[0].text).toHaveLength(100_000);
    }
    expect(parts[1]).toMatchObject({ type: 'fact', text: '25 Nm' });
  });

  it('preserves Arabic, emoji, RTL marks and script-like text verbatim', () => {
    const text =
      '<script>alert("x")</script> اضبط المقبض على {{fact:f1}} 😀\u200F';
    const parts = resolveTokens(text, [
      makeFact({ id: 'f1', value: '١٢', unit: 'نيوتن متر' }),
    ]);
    expect(parts).toHaveLength(3);
    expect(parts[0]).toEqual({
      type: 'text',
      kind: 'text',
      text: '<script>alert("x")</script> اضبط المقبض على ',
    });
    expect(parts[1]).toMatchObject({
      type: 'fact',
      text: '١٢ نيوتن متر',
    });
    expect(parts[2]).toEqual({
      type: 'text',
      kind: 'text',
      text: ' 😀\u200F',
    });
  });

  it('accepts facts as a Map or a plain object keyed by id', () => {
    const fact = makeFact({ id: 'f1', value: '-5', unit: '°C' });
    const asMap = new Map<string, GuideFactTokenView>([['f1', fact]]);
    const asObject: Record<string, GuideFactTokenView> = { f1: fact };

    for (const lookup of [asMap, asObject]) {
      const parts = resolveTokens('Set {{fact:f1}}.', lookup);
      expect(parts[1]).toMatchObject({ type: 'fact', text: '-5 °C' });
    }
  });

  it('formats large and decimal-comma values without changing them', () => {
    const parts = resolveTokens('{{fact:f1}} {{fact:f2}}', [
      makeFact({ id: 'f1', value: '2,5', unit: 'mm²' }),
      makeFact({ id: 'f2', value: '1000000000000', unit: 'Pa' }),
    ]);
    expect(parts[0]).toMatchObject({
      type: 'fact',
      text: '2,5 mm²',
    });
    expect(parts[2]).toMatchObject({
      type: 'fact',
      text: '1000000000000 Pa',
    });
  });
});

describe('senior workspace guide display edge cases', () => {
  it('selects a guide by id before version and reports unknown ids', () => {
    const v1 = makeGuide('g1', 1);
    const v2 = makeGuide('g2', 2);
    const state = { activeGuide: v2, guides: [v2, v1] };

    const byId = selectGuideFromState(state, {
      guideId: ' g1 ',
      version: '2',
    });
    expect(byId).toEqual({ guide: v1, isActive: false, notFound: false });

    const byVersion = selectGuideFromState(state, { version: ' 2 ' });
    expect(byVersion).toEqual({ guide: v2, isActive: true, notFound: false });

    const missingId = selectGuideFromState(state, { guideId: 'missing' });
    expect(missingId).toEqual({ guide: null, isActive: false, notFound: true });

    const missingVersion = selectGuideFromState(state, { version: '99' });
    expect(missingVersion).toEqual({
      guide: null,
      isActive: false,
      notFound: true,
    });
  });

  it('falls back to the active or first ready guide when no selector is given', () => {
    const ready = makeGuide('g-ready', 1);
    const failed = makeGuide('g-failed', 2, { status: 'failed' });
    const active = makeGuide('g-active', 3);

    expect(
      selectGuideFromState({ activeGuide: active, guides: [active, failed, ready] }),
    ).toEqual({ guide: active, isActive: true, notFound: false });

    expect(
      selectGuideFromState({ activeGuide: null, guides: [failed, ready] }),
    ).toEqual({ guide: ready, isActive: false, notFound: false });

    expect(
      selectGuideFromState({ activeGuide: null, guides: [failed] }),
    ).toEqual({ guide: null, isActive: false, notFound: false });
  });

  it('merges missing values and content check markers without duplicates or source noise', () => {
    const guide = makeGuide('g1', 1);
    guide.content.steps[0]!.instructions = [
      'Tighten to {{ check }} then test.',
      'Check {{CHECK}} before closing.',
    ];
    guide.content.sources = [
      {
        documentId: 'doc-1',
        title: 'Manual {{check}}',
        pages: '1 {{check}}',
        trust: 'manufacturer',
      },
    ];
    guide.checks = {
      missingValues: [
        'Torque',
        ' check:steps[0].instructions[0] ',
        'Torque',
      ],
    };

    expect(collectManualCheckValues(guide)).toEqual([
      'Torque',
      'check:steps[0].instructions[0]',
      'check:steps[0].instructions[1]',
    ]);
  });

  it('ignores non-array missing values and check markers that only appear in sources', () => {
    const guide = makeGuide('g1', 1);
    guide.checks = { missingValues: 'not-an-array' };
    guide.content.sources = [
      {
        documentId: 'doc-1',
        title: 'Manual {{check}}',
        pages: '2',
        trust: 'manufacturer',
      },
    ];
    expect(collectManualCheckValues(guide)).toEqual([]);
  });
});
