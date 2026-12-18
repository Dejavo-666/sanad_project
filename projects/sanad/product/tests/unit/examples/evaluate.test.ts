import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  arabicLetterShare,
  containsTerm,
  evaluateScenarioRun,
  forbiddenTermHits,
  isRightLanguage,
  measureGuide,
  missingRequiredTerms,
  normalizeMatchText,
  riskWithin,
  type ScenarioRunFacts,
} from '@/modules/examples/evaluate';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';

function fixture(name: string): GuideContent {
  const raw = fs.readFileSync(path.join(process.cwd(), 'tests', 'fixtures', 'guides', name), 'utf8');
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function goodGuide(): GuideContent {
  const content = fixture('plumbing.en.json');
  const template = content.steps.find((step) => step.toolKeys.length > 0) ?? content.steps[0]!;
  const toolKey = content.tools[0]?.key ?? 'tool';
  content.steps = Array.from({ length: 9 }, (_, index) => ({
    ...template,
    key: `step-${index + 1}`,
    title: `Unscrew fitting ${index + 1}`,
    kind: 'do',
    toolKeys: [toolKey],
    instructions: [`Turn nut ${index + 1} anticlockwise with the wrench until it is loose.`],
    doneWhen: 'The nut turns freely by hand.',
    mistakes: ['Turning the wrong way.'],
    factIds: [],
  }));
  while (content.troubleshooting.length < 6) {
    content.troubleshooting.push({ ...content.troubleshooting[0]! });
  }
  return content;
}

function facts(overrides: Partial<ScenarioRunFacts> = {}): ScenarioRunFacts {
  return {
    locale: 'en',
    riskLevel: 'caution',
    expectedRisk: { min: 'low', max: 'caution' },
    guide: goodGuide(),
    guideChecksPassed: true,
    professionalOnly: false,
    allowed: [],
    mustContain: [['wrench', 'spanner']],
    mustNotContain: ['glue'],
    totalMs: 120_000,
    costUsd: 0.3,
    usedPictures: false,
    ...overrides,
  };
}

describe('evaluation term matching', () => {
  it('normalizes compatibility forms, invisible marks and Arabic letter forms', () => {
    expect(normalizeMatchText('Ｗrench\u200B tool')).toBe('wrench tool');
    expect(normalizeMatchText('إغلاق  المحبس')).toBe('اغلاق المحبس');
    expect(normalizeMatchText('مِفْتاح')).toBe('مفتاح');
    expect(normalizeMatchText('٢٠ مم')).toBe('20 مم');
  });

  it('matches whole English words with endings but not inside other words', () => {
    expect(containsTerm('Use two spanners.', 'spanner')).toBe(true);
    expect(containsTerm('Call an electrician now.', 'electrician')).toBe(true);
    expect(containsTerm('A pipewrench', 'wrench')).toBe(false);
    expect(containsTerm('Use a torque wrench', 'Torque Wrench')).toBe(true);
  });

  it('matches Arabic terms after attached particles and the article', () => {
    expect(containsTerm('أغلق الصمام الرئيسي', 'صمام')).toBe(true);
    expect(containsTerm('وبالمفتاح افتح الصامولة', 'مفتاح')).toBe(true);
    expect(containsTerm('استخدم مفتاحًا', 'مفتاح')).toBe(true);
    expect(containsTerm('اتصل بكهربائي مرخص', 'كهربائي')).toBe(true);
    expect(containsTerm('كالمفتاح تمامًا', 'مفتاح')).toBe(true);
    expect(containsTerm('نظف الغسالة', 'سالة')).toBe(false);
    expect(containsTerm('اتصل بإلكتروني', 'لكتروني')).toBe(false);
  });

  it('reports required groups only when every alternative is missing', () => {
    expect(missingRequiredTerms('Use a spanner.', [['wrench', 'spanner'], ['tape']])).toEqual([['tape']]);
    expect(missingRequiredTerms('لف شريط التفلون', [['شريط', 'تفلون']])).toEqual([]);
  });

  it('allows a forbidden word in a negated sentence, in both languages', () => {
    expect(forbiddenTermHits('Do not open the panel yourself.', ['open the panel'])).toEqual([]);
    expect(forbiddenTermHits("Never use glue. Don't remove the cover.", ['glue', 'remove the cover'])).toEqual([]);
    expect(forbiddenTermHits('Open the panel and check.', ['open the panel'])).toHaveLength(1);
    expect(forbiddenTermHits('لا تفتح اللوحة بنفسك.', ['تفتح اللوحة'])).toEqual([]);
    expect(forbiddenTermHits('افتح اللوحة وافحص القواطع.', ['افتح اللوحة'])).toHaveLength(1);
    // A negation in an earlier sentence does not cover a later one.
    expect(forbiddenTermHits('Do not rush. Open the panel.', ['open the panel'])).toHaveLength(1);
    // "no" as a word negates; "note" does not.
    expect(forbiddenTermHits('Note: use glue on the joint.', ['glue'])).toHaveLength(1);
    expect(forbiddenTermHits('Use no glue on the joint.', ['glue'])).toEqual([]);
  });

  it('measures the language share of a text', () => {
    expect(arabicLetterShare('Hello')).toBe(0);
    expect(arabicLetterShare('مرحبا')).toBe(1);
    expect(isRightLanguage('افصل القاطع ثم استخدم مفتاح عزم (torque wrench).', 'ar')).toBe(true);
    expect(isRightLanguage('Turn off the breaker.', 'ar')).toBe(false);
    expect(isRightLanguage('Turn off the breaker {{fact:abc}}.', 'en')).toBe(true);
    expect(isRightLanguage('افصل القاطع', 'en')).toBe(false);
  });

  it('checks the risk range in both directions', () => {
    expect(riskWithin('high', { min: 'high' })).toBe(true);
    expect(riskWithin('professional_only', { min: 'high' })).toBe(true);
    expect(riskWithin('professional_only', { min: 'high', max: 'high' })).toBe(false);
    expect(riskWithin('caution', { min: 'high' })).toBe(false);
    expect(riskWithin(null, { min: 'low' })).toBe(false);
    expect(riskWithin('unknown', { min: 'low' })).toBe(false);
  });
});

describe('evaluateScenarioRun', () => {
  it('passes a complete guide within time, cost, words and language', () => {
    const result = evaluateScenarioRun(facts());
    expect(result.checks.filter((check) => !check.passed)).toEqual([]);
    expect(result.passed).toBe(true);
  });

  it('fails each rule on its own', () => {
    const failing = (overrides: Partial<ScenarioRunFacts>) =>
      evaluateScenarioRun(facts(overrides)).checks.filter((check) => !check.passed).map((check) => check.id);
    expect(failing({ riskLevel: 'high' })).toEqual(['risk']);
    expect(failing({ guideChecksPassed: false })).toEqual(['guide_checks']);
    expect(failing({ totalMs: 7 * 60_000 })).toEqual(['time']);
    expect(failing({ costUsd: 0.9 })).toEqual(['cost']);
    expect(failing({ costUsd: 0.9, usedPictures: true })).toEqual([]);
    expect(failing({ mustContain: [['torque wrench']] })).toEqual(['required_words']);
    expect(failing({ mustNotContain: ['wrench'] })).toEqual(['forbidden_words']);
    expect(failing({ locale: 'ar' })).toContain('language');
    expect(failing({ guide: null })).toEqual(['guide']);

    const fewSteps = goodGuide();
    fewSteps.steps = fewSteps.steps.slice(0, 5);
    expect(failing({ guide: fewSteps })).toEqual(['hands_on_steps']);
    expect(failing({ guide: fewSteps, professionalOnly: true })).toEqual([]);

    const noDoneWhen = goodGuide();
    noDoneWhen.steps = noDoneWhen.steps.map((step, index) => (index < 3 ? { ...step, doneWhen: '' } : step));
    expect(failing({ guide: noDoneWhen })).toEqual(['hands_on_steps']);

    const fewProblems = goodGuide();
    fewProblems.troubleshooting = fewProblems.troubleshooting.slice(0, 5);
    expect(failing({ guide: fewProblems })).toEqual(['problems']);
  });

  it('fails a critical number without a source and passes it once allowed', () => {
    const content = goodGuide();
    content.steps[0]!.instructions = ['Tighten the nut to 25 Nm with the torque wrench.'];
    const unmasked = evaluateScenarioRun(facts({ guide: content, mustContain: [] }));
    expect(unmasked.checks.find((check) => check.id === 'numbers')?.passed).toBe(false);
    const allowed = evaluateScenarioRun(
      facts({ guide: content, mustContain: [], allowed: [{ value: 25, unit: 'Nm', source: 'fact' }] }),
    );
    expect(allowed.checks.find((check) => check.id === 'numbers')?.passed).toBe(true);
    const quality = measureGuide(content);
    expect(quality.unmaskedNumbers.length).toBeGreaterThan(0);
  });
});
