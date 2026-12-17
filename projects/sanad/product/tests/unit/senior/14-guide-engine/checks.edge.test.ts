import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildGuideSources,
  checkGuideReferences,
  enforceGuideSafety,
  findVagueInstructions,
  isVagueInstruction,
  maskGuideClaimFindings,
  sanitizeGuideReferences,
  scanGuideClaims,
} from '@/modules/guides/checks';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import type { RiskAssessment } from '@/modules/safety/types';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function waterRisk(level: RiskAssessment['level'] = 'caution'): RiskAssessment {
  return {
    projectId: 'project-1',
    level,
    ruleLevel: level,
    aiLevel: 'low',
    aiAvailable: true,
    reasons: [],
    hazards: [],
    requirements: [
      {
        itemKey: 'safety:water_plumbing_caution:0',
        ruleId: 'water_plumbing_caution',
        text: {
          en: 'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.',
          ar: 'أغلق أقرب صمام عزل وافتح الحنفية لتحرير الضغط قبل فك الوصلات.',
        },
      },
    ],
    checklist: [],
    missingInformation: [],
    ruleIds: ['water_plumbing_caution'],
    matchedRuleIds: ['water_plumbing_caution'],
    professional: null,
    assessedAt: '2026-12-16T00:00:00.000Z',
  };
}

describe('senior guide checks edge cases', () => {
  it('passes references, claim scanning and vague checks on every guide fixture', () => {
    const dir = path.join(process.cwd(), 'tests', 'fixtures', 'guides');
    const files = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith('.json'))
      .sort();
    expect(files.length).toBeGreaterThanOrEqual(6);
    for (const file of files) {
      const content = fixtureContent(file);
      const refs = checkGuideReferences(content, {
        verifiedFactIds: [],
        riskLevel: 'caution',
      });
      expect(refs.ok, file).toBe(true);
      expect(scanGuideClaims(content, []), file).toEqual([]);
      expect(findVagueInstructions(content), file).toEqual([]);
    }
  });

  it('flags and masks an invented ASCII decimal-comma torque value', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 45,5 Nm before refitting the cover.';
    const findings = scanGuideClaims(content, []);
    expect(findings.map((finding) => finding.path)).toContain(
      'steps[1].instructions[0]',
    );
    const masked = maskGuideClaimFindings(content, findings);
    expect(masked.content.steps[1]!.instructions[0]).not.toContain('45,5');
    expect(masked.content.steps[1]!.instructions[0]).toContain('{{check}}');
  });

  it('flags invented decimal-comma torques written with Arabic-Indic and Persian digits', () => {
    for (const text of [
      'شد الصامولة إلى ٤٥,٥ نيوتن متر ثم افحص.',
      'Tighten the retaining nut to ۴۵,۵ Nm then check it.',
    ]) {
      const content = fixtureContent();
      content.steps[1]!.instructions[0] = text;
      expect(scanGuideClaims(content, []).map((finding) => finding.path)).toContain(
        'steps[1].instructions[0]',
      );
    }
  });

  it('accepts an allowed decimal-comma value without masking it', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 10,5 Nm before refitting the cover.';
    const findings = scanGuideClaims(content, [
      { value: 10.5, unit: 'Nm', source: 'user' },
    ]);
    expect(findings).toEqual([]);
  });

  it('allows a verified value converted to another unit such as 0.23 kV for 230 V', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Check that the supply is 0.23 kV before removing the cover.';
    const findings = scanGuideClaims(content, [
      { value: 230, unit: 'V', source: 'fact' },
    ]);
    expect(findings).toEqual([]);
  });

  it('does not match 25 inside 125, 250 or 25.4', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Set the nut to 125 Nm, then 250 Nm, then 25.4 Nm, never 25 Nm.';
    const findings = scanGuideClaims(content, [
      { value: 25, unit: 'Nm', source: 'user' },
    ]);
    const stepFinding = findings.find(
      (finding) => finding.path === 'steps[1].instructions[0]',
    );
    expect(stepFinding?.hits).toHaveLength(3);
    expect(stepFinding?.hits.map((hit) => hit.value)).toEqual([
      '125',
      '250',
      '25.4',
    ]);
  });

  it('flags a critical value written with full-width digits', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to ４５ Nm before refitting the cover.';
    const findings = scanGuideClaims(content, []);
    expect(findings.map((finding) => finding.path)).toContain(
      'steps[1].instructions[0]',
    );
  });

  it('flags a critical value separated from its unit by a zero-width space', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 45\u200B Nm before refitting the cover.';
    const findings = scanGuideClaims(content, []);
    expect(findings.map((finding) => finding.path)).toContain(
      'steps[1].instructions[0]',
    );
  });

  it('flags both sides of a tolerance such as 12 ±0.5 Nm', () => {
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 12 ±0.5 Nm before refitting the cover.';
    const findings = scanGuideClaims(content, []);
    const stepFinding = findings.find(
      (finding) => finding.path === 'steps[1].instructions[0]',
    );
    expect(stepFinding?.hits.some((hit) => hit.text.includes('12'))).toBe(true);
  });

  it('scans a material quantity stored separately from its critical unit', () => {
    const content = fixtureContent();
    content.materials[0] = {
      ...content.materials[0]!,
      name: 'Engine oil',
      quantity: '4.2',
      unit: 'L',
      spec: undefined,
      compatibility: undefined,
      note: 'Filling the engine oil sump after draining.',
    };
    const findings = scanGuideClaims(content, []);
    expect(
      findings.some((finding) => finding.path.startsWith('materials[0]')),
    ).toBe(true);
  });

  it('flags bare millimetre sizes in tool size and material specification fields', () => {
    const content = fixtureContent();
    content.tools[0]!.size = '13 mm';
    content.materials[0]!.spec = '13 mm';
    const paths = scanGuideClaims(content, []).map((finding) => finding.path);
    expect(paths).toContain('tools[0].size');
    expect(paths).toContain('materials[0].spec');
  });

  it('detects vague Arabic instructions with diacritics and tatweel', () => {
    expect(isVagueInstruction('أَزِلِ الغِطَاءَ.')).toBe(true);
    expect(isVagueInstruction('أزــل الغطاء.')).toBe(true);
  });

  it('does not treat a detailed instruction as vague', () => {
    expect(
      isVagueInstruction(
        'Find the small cap on the handle, lift it with the flat screwdriver and check that the screw head is dry.',
      ),
    ).toBe(false);
  });

  it('reports a disallowed explicit step kind in a professional_only guide', () => {
    const content = fixtureContent();
    const allowed = ['understand', 'prepare', 'make_safe', 'ask'];
    content.steps.forEach((step, index) => {
      step.kind = allowed[index % allowed.length];
    });
    content.steps[0]!.kind = 'disassemble';
    const result = checkGuideReferences(content, {
      verifiedFactIds: [],
      riskLevel: 'professional_only',
    });
    expect(
      result.issues.some(
        (issue) =>
          issue.code === 'disallowed_step_kind' &&
          issue.path === 'steps[0].kind',
      ),
    ).toBe(true);
  });

  it('reports a professional_only step that has no allowed kind', () => {
    const content = fixtureContent();
    const allowed = ['understand', 'prepare', 'make_safe', 'ask'];
    content.steps.forEach((step, index) => {
      step.kind = allowed[index % allowed.length];
    });
    delete content.steps[0]!.kind;
    const result = checkGuideReferences(content, {
      verifiedFactIds: [],
      riskLevel: 'professional_only',
    });
    expect(
      result.issues.some(
        (issue) =>
          issue.code === 'disallowed_step_kind' &&
          issue.path === 'steps[0].kind',
      ),
    ).toBe(true);
  });

  it('removes an English gerund hands-on step from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'understand_valve',
      title: 'Understand the gas valve',
      goal: 'Know what the gas valve controls',
      kind: 'understand',
      instructions: [
        'Removing the old gas valve and connecting a new one comes after the professional visit.',
      ],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(result.removedStepKeys).toContain('understand_valve');
  });

  it('removes an Arabic change-the-tap step from a professional_only guide', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'change_tap',
      title: 'افهم الحنفية',
      goal: 'اعرف نوع الحنفية',
      kind: 'understand',
      instructions: [
        'غيّر الحنفية القديمة بحنفية جديدة بعد إغلاق الماء.',
      ],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'ar',
    });
    expect(result.removedStepKeys).toContain('change_tap');
  });

  it('inserts isolation before a hands-on step even when the AI labels it prepare', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'prep_remove',
      title: 'Prepare the cartridge area',
      goal: 'Get ready to take out the cartridge',
      kind: 'prepare',
      instructions: [
        'Unscrew the retaining nut with the adjustable spanner and remove the old cartridge from the tap body.',
      ],
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.key).toBe('safety-isolation');
    expect(result.content.steps[0]?.kind).toBe('make_safe');
  });

  it('does not count a warning that mentions turning off the water as an isolation step', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'read_label',
      title: 'Read the warning label',
      goal: 'Know what is unsafe before starting',
      kind: 'prepare',
      instructions: ['Read the warning label beside the valve before starting.'],
      observe: 'Check that you understand the warning.',
      doneWhen: 'You know what the label says.',
      warnings: ['Never turn off the water supply while the heater is hot.'],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.key).toBe('safety-isolation');
  });

  it('does not count a make_safe step that only says keep the area safe as isolation', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'clear_area',
      title: 'Keep the work area safe',
      goal: 'Keep people away while you work',
      kind: 'make_safe',
      instructions: [
        'Clear the floor and keep children and pets away from the work area.',
      ],
      observe: 'Check that nobody is in the work area.',
      doneWhen: 'The work area is clear.',
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'en',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.key).toBe('safety-isolation');
  });

  it('does not treat Arabic close-the-cover wording as water isolation', () => {
    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'close_cover',
      title: 'أغلق غطاء الصنبور',
      goal: 'اقرأ الملصق قبل البدء',
      kind: 'prepare',
      instructions: ['أغلق غطاء الصنبور بإحكام ثم اقرأ الملصق.'],
      observe: 'تأكد من إغلاق الغطاء.',
      doneWhen: 'الغطاء مغلق.',
      warnings: [],
    };
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'ar',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.key).toBe('safety-isolation');
  });

  it('inserts an Arabic isolation step using the Arabic rule text when none exists', () => {
    const content = fixtureContent();
    content.steps = content.steps.map((step, index) => ({
      ...step,
      key: `handson-${index}`,
      kind: 'work',
      instructions: [
        'Unscrew the retaining nut with the adjustable spanner and remove the old cartridge.',
      ],
      warnings: [],
    }));
    const result = enforceGuideSafety(content, {
      risk: waterRisk(),
      riskLevel: 'caution',
      locale: 'ar',
    });
    expect(result.insertedIsolationStep).toBe(true);
    expect(result.content.steps[0]?.title).toBe('اجعل المنطقة آمنة قبل البدء');
    expect(result.content.steps[0]?.instructions.join(' ')).toContain(
      'أغلق أقرب صمام عزل',
    );
  });

  it('does not keep hands-on troubleshooting fixes in a professional_only guide', () => {
    const content = fixtureContent();
    content.troubleshooting[0]!.fix = [
      'Unscrew the gas pipe fitting and replace the valve.',
    ];
    const result = enforceGuideSafety(content, {
      riskLevel: 'professional_only',
      locale: 'en',
    });
    expect(JSON.stringify(result.content.troubleshooting)).not.toContain(
      'Unscrew the gas pipe fitting',
    );
  });

  it('builds sources only from referenced verified facts', () => {
    const content = fixtureContent();
    content.steps[1]!.factIds = ['f1'];
    content.steps[1]!.instructions[0] = 'Use {{fact:f1}} here.';
    content.steps[2]!.instructions[0] = 'Check {{fact:f2}} here.';
    const sources = buildGuideSources(content, {
      facts: [
        {
          id: 'f1',
          value: '25',
          unit: 'Nm',
          documentId: 'doc-1',
          page: 2,
          trust: 'manufacturer',
          verified: true,
        },
        {
          id: 'f2',
          value: '30',
          unit: 'Nm',
          documentId: 'doc-2',
          page: 5,
          trust: 'manufacturer',
          verified: false,
        },
        {
          id: 'f3',
          value: '40',
          unit: 'Nm',
          documentId: 'doc-3',
          page: 7,
          trust: 'manufacturer',
          verified: true,
        },
      ],
    });
    expect(sources.map((source) => source.documentId)).toEqual(['doc-1']);
  });

  it('merges adjacent fact pages and ignores non-positive page numbers', () => {
    const content = fixtureContent();
    content.steps[1]!.factIds = ['f1', 'f2', 'f3', 'f4'];
    const sources = buildGuideSources(content, {
      facts: [
        {
          id: 'f1',
          value: '25',
          unit: 'Nm',
          documentId: 'doc-1',
          page: 1,
          trust: 'manufacturer',
          verified: true,
        },
        {
          id: 'f2',
          value: '26',
          unit: 'Nm',
          documentId: 'doc-1',
          page: 2,
          trust: 'manufacturer',
          verified: true,
        },
        {
          id: 'f3',
          value: '27',
          unit: 'Nm',
          documentId: 'doc-1',
          page: 4,
          trust: 'manufacturer',
          verified: true,
        },
        {
          id: 'f4',
          value: '28',
          unit: 'Nm',
          documentId: 'doc-1',
          page: 0,
          trust: 'manufacturer',
          verified: true,
        },
      ],
    });
    expect(sources).toHaveLength(1);
    expect(sources[0]?.pages).toBe('1-2, 4');
    expect(sources[0]?.trust).toBe('manufacturer');
  });

  it('sanitizes unknown fact tokens, tool keys and duplicate step keys', () => {
    const content = fixtureContent();
    content.steps[0]!.key = 'same_key';
    content.steps[1]!.key = 'same_key';
    content.steps[2]!.instructions[0] = 'Use {{fact:missing}} and continue.';
    content.steps[2]!.toolKeys = ['ghost-tool'];
    content.steps[2]!.factIds = ['missing'];
    const sanitized = sanitizeGuideReferences(content, new Set<string>());
    const keys = sanitized.content.steps.map((step) => step.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(sanitized.content.steps[2]!.instructions[0]).toContain('{{check}}');
    expect(sanitized.content.steps[2]!.instructions[0]).not.toContain('missing');
    expect(sanitized.content.steps[2]!.toolKeys).toEqual([]);
    expect(sanitized.content.steps[2]!.factIds).toEqual([]);
  });
});
