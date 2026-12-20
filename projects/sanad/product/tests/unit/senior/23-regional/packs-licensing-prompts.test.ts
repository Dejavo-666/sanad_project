import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import {
  buildAssistantSystemPrompt,
} from '@/modules/assistant/prompts';
import {
  buildGuidePlanUserPrompt,
  buildGuideWriteUserPrompt,
} from '@/modules/guides/prompts';
import { buildIdentifyMatchUserParts } from '@/modules/identification/prompts';
import { buildManualSearchSystemPrompt } from '@/modules/manual-search/prompts';
import {
  buildSupplierSearchPrompt,
  buildSupplierSearchQuery,
  buildSupplierSearchSystemPrompt,
  buildGuideTranslationSystemPrompt,
  buildGuideTranslationUserPrompt,
} from '@/modules/regions/prompts';
import {
  getRegionPack,
  listRegionPackFiles,
  regionContext,
} from '@/modules/regions/service';
import { regionPackFileSchema } from '@/modules/regions/types';
import { assessRisk, getRisk } from '@/modules/safety/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import {
  ADMIT_UNCERTAINTY_RULE,
  NO_UNVERIFIED_SPEC_RULE,
  UNTRUSTED_CONTENT_RULE,
} from '@/server/ai/prompts';
import {
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
} from './helpers';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertStatementRule(node: unknown, file: string): void {
  if (Array.isArray(node)) {
    for (const item of node) {
      assertStatementRule(item, file);
    }
    return;
  }
  if (!isRecord(node)) {
    return;
  }
  if (typeof node.certainty === 'string') {
    expect(['official', 'reported', 'general']).toContain(node.certainty);
    expect(typeof node.checkedOn).toBe('string');
    expect(String(node.checkedOn).trim().length).toBeGreaterThan(0);
    if (node.certainty === 'official' || node.certainty === 'reported') {
      expect(isRecord(node.source), `${file} needs a source`).toBe(true);
      const source = node.source as Record<string, unknown>;
      expect(typeof source.title).toBe('string');
      expect(String(source.title).trim().length).toBeGreaterThan(0);
      expect(String(source.url)).toMatch(/^https:\/\//);
    } else {
      expect(node.source, `${file} general source must be null`).toBeNull();
    }
  }
  for (const value of Object.values(node)) {
    assertStatementRule(value, file);
  }
}

describe('senior regional packs', () => {
  it('parses every pack file and follows the source rule for every statement', () => {
    const files = listRegionPackFiles();
    expect(files).toContain('jo.json');
    expect(files).toContain('generic.json');
    for (const fileName of files) {
      const raw = JSON.parse(
        fs.readFileSync(
          path.join(process.cwd(), 'content', 'regions', 'packs', fileName),
          'utf8',
        ),
      ) as unknown;
      expect(() => regionPackFileSchema.parse(raw), fileName).not.toThrow();
      assertStatementRule(raw, fileName);
    }
  });

  it('contains the checked Jordan facts, authorities, licensed rules and enough local terms', () => {
    const raw = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'content', 'regions', 'packs', 'jo.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
    expect(raw.country).toBe('JO');
    expect(raw.currency).toBe('JOD');
    expect(raw.units).toBe('metric');
    expect(raw.languages).toEqual(expect.arrayContaining(['ar', 'en']));

    const electricity = raw.electricity as Record<string, unknown>;
    expect(electricity.voltage).toBe(230);
    expect(electricity.frequency).toBe(50);
    expect(electricity.plugTypes).toEqual(['C', 'F', 'G']);
    expect(electricity.certainty).toBe('reported');
    expect(electricity.source).toEqual({
      title: 'WorldStandards: Power plug, socket and mains voltage in Jordan',
      url: 'https://www.worldstandards.eu/electricity/plug-voltage-by-country/jordan/',
    });
    expect(electricity.checkedOn).toBe('2026-12-20');
    expect(String(electricity.notes)).toMatch(/actual socket/i);

    const authorities = raw.authorities as Array<Record<string, unknown>>;
    const names = authorities.map((entry) => String(entry.name)).join(' | ');
    expect(names).toMatch(/Jordan Standards and Metrology Organization/);
    expect(names).toMatch(/Energy and Minerals Regulatory Commission/);
    expect(names).toMatch(/Jordan National Building Council/);
    expect(names).toMatch(/Ministry of Agriculture/);
    expect(names).toMatch(/Water Authority of Jordan/);
    for (const authority of authorities) {
      expect(authority.url).toBeNull();
      expect(authority.certainty).toBe('general');
      expect(authority.source).toBeNull();
    }

    const expectedRuleIds = [
      'gas_systems',
      'electrical_panel_meter_supply',
      'new_circuits_fixed_wiring',
      'grid_connection',
      'high_voltage_battery_solar_dc',
      'structural_work',
      'confined_spaces_wells_tanks',
    ];
    const rulesFile = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'content', 'safety', 'rules.json'),
        'utf8',
      ),
    ) as { rules: Array<{ id: string }> };
    const knownRuleIds = new Set(rulesFile.rules.map((rule) => rule.id));
    const licensed = raw.licensedWork as Array<Record<string, unknown>>;
    expect(licensed).toHaveLength(1);
    expect(licensed[0]?.certainty).toBe('general');
    expect(licensed[0]?.source).toBeNull();
    const ruleIds = licensed[0]?.ruleIds as string[];
    expect([...ruleIds].sort()).toEqual([...expectedRuleIds].sort());
    for (const id of ruleIds) {
      expect(knownRuleIds.has(id), id).toBe(true);
    }

    const terms = raw.localTerms as Array<Record<string, unknown>>;
    expect(terms.length).toBeGreaterThanOrEqual(20);
    expect(terms.length).toBeLessThanOrEqual(40);
    const termKeys = terms.map((term) => String(term.key));
    expect(new Set(termKeys).size).toBe(terms.length);
    for (const key of [
      'tap',
      'stop_valve',
      'hose',
      'hammer',
      'screwdriver',
      'pliers',
      'drill',
      'angle_grinder',
      'socket_outlet',
      'plug',
      'light_bulb',
      'screw',
      'nut',
      'rubber_washer',
      'car_radiator',
      'spark_plugs',
      'tyre',
      'concrete',
      'gravel',
      'plaster',
    ]) {
      expect(termKeys, key).toContain(key);
    }
    for (const term of terms) {
      expect(String(term.en).trim().length).toBeGreaterThan(0);
      expect(String(term.ar).trim().length).toBeGreaterThan(0);
      expect(Array.isArray(term.local)).toBe(true);
      expect((term.local as string[]).length).toBeGreaterThan(0);
      expect(term.certainty).toBe('general');
      expect(term.source).toBeNull();
    }

    const generic = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'content', 'regions', 'packs', 'generic.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
    const genericLicensed = generic.licensedWork as Array<Record<string, unknown>>;
    expect(genericLicensed).toHaveLength(1);
    expect([...(genericLicensed[0]?.ruleIds as string[])].sort()).toEqual(
      [...expectedRuleIds].sort(),
    );
  });

  it('serves the Jordan pack and falls back to the generic pack plus country settings', () => {
    const jordan = getRegionPack(' jo ');
    expect(jordan.known).toBe(true);
    expect(jordan.country).toBe('JO');
    expect(jordan.currency).toBe('JOD');
    expect(jordan.currencyInfo.minorUnits).toBe(3);
    expect(jordan.units).toBe('metric');
    expect(jordan.emergency.known).toBe(true);
    expect(jordan.emergency.emergency).toBe('911');
    expect(jordan.emergency.source?.url).toMatch(/^https:\/\//);
    expect(jordan.notice).toBeNull();

    const us = getRegionPack('us');
    expect(us.known).toBe(false);
    expect(us.code).toBe('US');
    expect(us.name).toEqual({ en: 'United States', ar: 'الولايات المتحدة' });
    expect(us.currency).toBe('USD');
    expect(us.currencyInfo.minorUnits).toBe(2);
    expect(us.units).toBe('imperial');
    expect(us.notice?.en).toContain(
      'We do not have a checked country profile for United States yet',
    );
    expect(us.notice?.ar).toContain('الولايات المتحدة');
    expect(us.emergency.known).toBe(true);
    expect(us.emergency.emergency).toBe('911');

    const unknown = getRegionPack('ZZ');
    expect(unknown.known).toBe(false);
    expect(unknown.notice?.en).toContain('ZZ');
    expect(unknown.emergency.known).toBe(false);
    expect(unknown.emergency.generalText.en).toBe(
      'Call your local emergency number',
    );
    expect(unknown.emergency.generalText.ar).toBe('اتصل برقم الطوارئ المحلي');

    const empty = getRegionPack(null);
    expect(empty.known).toBe(false);
    expect(empty.notice?.en).toContain('your country');
    expect(empty.notice?.ar).toContain('بلدك');
  });

  it('builds certainty-tagged region context with no numeric specifications', () => {
    const known = regionContext({ country: 'JO' });
    expect(known).toMatch(/\[reported\] Jordan/);
    expect(known).toMatch(/often sold as/i);
    expect(known).toMatch(/asked about locally/i);
    expect(known).toMatch(/actual socket/i);
    expect(known).not.toMatch(/[0-9]/);
    for (const line of known.split('\n').filter((line) => line.length > 0)) {
      expect(line).toMatch(/^\[(official|reported|general)\]/);
    }
    expect(regionContext(getRegionPack('JO'))).toBe(known);

    const unknown = regionContext({ country: null });
    expect(unknown).toMatch(/We do not have a checked country profile/i);
    expect(unknown).not.toMatch(/[0-9]/);
    for (const line of unknown.split('\n').filter((line) => line.length > 0)) {
      expect(line).toMatch(/^\[(official|reported|general)\]/);
    }
    expect(regionContext({ country: 'US' })).toContain(
      'We do not have a checked country profile for United States yet',
    );
  });
});

describe('senior region context in AI prompts', () => {
  it('adds region facts and rules to the guide plan and write prompts', () => {
    const plan = buildGuidePlanUserPrompt({
      project: { goal: 'Replace a leaking kitchen tap cartridge' },
      country: 'JO',
      locale: 'en',
    });
    expect(plan).toContain('[reported] Jordan');
    expect(plan).toMatch(/often sold as/i);
    expect(plan).toMatch(/asked about locally/i);

    const write = buildGuideWriteUserPrompt({
      part: 'a',
      project: { goal: 'Replace a leaking kitchen tap cartridge' },
      country: 'JO',
      locale: 'en',
    });
    expect(write).toContain('[reported] Jordan');
    expect(write).toMatch(/often sold as/i);
    expect(write).toMatch(/asked about locally/i);

    const unknownPlan = buildGuidePlanUserPrompt({
      project: { goal: 'Replace a leaking kitchen tap cartridge' },
      country: null,
      locale: 'en',
    });
    expect(unknownPlan).toMatch(/We do not have a checked country profile/i);
  });

  it('adds region context to the identification match prompt', () => {
    const parts = buildIdentifyMatchUserParts(
      {
        read: { labels: [], visible: [] },
        userText: 'Replace the leaking kitchen tap cartridge',
        measurements: [],
        locale: 'en',
        photoCount: 0,
        country: 'JO',
      },
      [],
    );
    const text = parts
      .map((part) => (part.kind === 'text' ? part.text : ''))
      .join('\n');
    expect(text).toContain('[reported] Jordan');
    expect(text).toMatch(/often sold as/i);
    expect(text).toMatch(/asked about locally/i);

    const unknownParts = buildIdentifyMatchUserParts(
      {
        read: { labels: [], visible: [] },
        userText: 'Replace the leaking kitchen tap cartridge',
        measurements: [],
        locale: 'en',
        photoCount: 0,
        country: null,
      },
      [],
    );
    const unknownText = unknownParts
      .map((part) => (part.kind === 'text' ? part.text : ''))
      .join('\n');
    expect(unknownText).toMatch(/We do not have a checked country profile/i);
  });

  it('adds region context and shared safety lines to the assistant prompt', () => {
    const prompt = buildAssistantSystemPrompt({
      locale: 'en',
      experience: 'beginner',
      units: 'metric',
      country: 'JO',
      mode: 'answer',
      riskLevel: 'low',
      failedAttempts: 0,
    });
    expect(prompt).toContain(UNTRUSTED_CONTENT_RULE);
    expect(prompt).toContain('[reported] Jordan');
    expect(prompt).toMatch(/often sold as/i);
    expect(prompt).toMatch(/asked about locally/i);

    const unknown = buildAssistantSystemPrompt({
      locale: 'ar',
      experience: 'beginner',
      units: 'metric',
      country: null,
      mode: 'answer',
      riskLevel: 'low',
      failedAttempts: 0,
    });
    expect(unknown).toMatch(/We do not have a checked country profile/i);
  });
});

describe('senior translation and supplier search prompts', () => {
  it('uses the shared system prompt lines for guide translation', () => {
    const system = buildGuideTranslationSystemPrompt('ar');
    expect(system).toContain(UNTRUSTED_CONTENT_RULE);
    expect(system).toContain(ADMIT_UNCERTAINTY_RULE);
    expect(system).toContain(NO_UNVERIFIED_SPEC_RULE);
    expect(system).toContain('Arabic');
    expect(system).toContain('{{...}}');

    const user = buildGuideTranslationUserPrompt({
      targetLocale: 'ar',
      sourceLocale: 'en',
      fields: [
        { path: 'overview.goal', value: 'Use {{fact:1}} and 10 Nm.' },
        { path: 'steps[0].title', value: 'Tighten the nut' },
      ],
      categorySlug: 'plumbing',
      guideVersion: 1,
    });
    expect(user).toContain('Target locale: ar');
    expect(user).toContain('Category slug: plumbing');
    expect(user).toContain('"overview.goal"');
    expect(user).toContain('Use {{fact:1}} and 10 Nm.');
    expect(user).toContain('"steps[0].title"');
  });

  it('builds the supplier search query and prompt from item, city and country', () => {
    const query = buildSupplierSearchQuery({
      item: ' replacement tap cartridge ',
      city: ' Amman ',
      country: 'jo',
    });
    expect(query).toContain('Amman');
    expect(query).toMatch(/Jordan/);
    expect(query).toContain('JO');
    expect(query).toContain('replacement tap cartridge');

    const prompt = buildSupplierSearchPrompt({
      item: 'replacement tap cartridge',
      city: 'Amman',
      country: 'JO',
    });
    expect(prompt).toContain('replacement tap cartridge');
    expect(prompt).toContain('Amman');
    expect(prompt).toContain('JO');
    expect(prompt).toContain('Jordan');
    expect(buildSupplierSearchSystemPrompt()).toMatch(/Never call .*official/i);
  });

  it('includes the shared untrusted-content rule in the supplier search system prompt', () => {
    expect(buildManualSearchSystemPrompt()).toContain(UNTRUSTED_CONTENT_RULE);
    expect(buildSupplierSearchSystemPrompt()).toContain(UNTRUSTED_CONTENT_RULE);
  });
});

describe('senior local licensing risk reason', () => {
  const originalEnv = saveEnv();
  let db: Db;

  beforeEach(async () => {
    setupTestEnv();
    resetAiForTests();
    clearScripts();
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));
    db = await createTestDb();
  });

  afterEach(() => {
    clearScripts();
    resetAiForTests();
    restoreEnv(originalEnv);
  });

  it('adds one local_licensing reason for a gas job in both languages and none for a tap job', async () => {
    const userId = await seedUser(db, { country: 'JO' });
    const gasProject = await seedProject(db, userId, {
      goal: 'Repair a leaking gas pipe under the kitchen sink so the smell stops.',
      kind: 'repair',
    });
    const gasRisk = await assessRisk(
      { id: gasProject.id, userId: gasProject.userId },
      null,
      null,
      { db },
    );
    const gasReason = gasRisk.reasons.find(
      (reason) => reason.code === 'local_licensing',
    );
    expect(gasReason).toBeDefined();
    expect(gasReason?.ruleId).toBeNull();
    expect(gasReason?.source).toBe('rule');
    expect(gasReason?.text.en).toMatch(/licensed professional/i);
    expect(gasReason?.text.ar).toMatch(/مرخّص/);
    expect(gasRisk.level).toBe(gasRisk.ruleLevel);
    const stored = await getRisk(gasProject.id, { db });
    expect(
      stored?.reasons.some((reason) => reason.code === 'local_licensing'),
    ).toBe(true);

    const tapProject = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge under the sink.',
      kind: 'repair',
    });
    const tapRisk = await assessRisk(
      { id: tapProject.id, userId: tapProject.userId },
      null,
      null,
      { db },
    );
    expect(
      tapRisk.reasons.some((reason) => reason.code === 'local_licensing'),
    ).toBe(false);
  });

  it('adds the licensing reason for an Arabic gas job and for an unknown country pack', async () => {
    const jordanUser = await seedUser(db, { country: 'JO', locale: 'ar' });
    const arabicProject = await seedProject(db, jordanUser, {
      goal: 'إصلاح تسريب غاز في المطبخ قبل أن يشتعل',
      kind: 'repair',
    });
    const arabicRisk = await assessRisk(
      { id: arabicProject.id, userId: arabicProject.userId },
      null,
      null,
      { db },
    );
    expect(arabicRisk.matchedRuleIds).toContain('gas_systems');
    const arabicReason = arabicRisk.reasons.find(
      (reason) => reason.code === 'local_licensing',
    );
    expect(arabicReason?.text.en).toMatch(/licensed professional/i);
    expect(arabicReason?.text.ar).toMatch(/مرخّص/);

    const usUser = await seedUser(db, { country: 'US' });
    const usProject = await seedProject(db, usUser, {
      goal: 'Repair a leaking gas valve on the kitchen stove',
      kind: 'repair',
    });
    const usRisk = await assessRisk(
      { id: usProject.id, userId: usProject.userId },
      null,
      null,
      { db },
    );
    const usReason = usRisk.reasons.find(
      (reason) => reason.code === 'local_licensing',
    );
    expect(usReason?.text.en).toMatch(/licensed professional/i);
    expect(usRisk.level).toBe(usRisk.ruleLevel);
  });
});
