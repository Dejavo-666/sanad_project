import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getRegionPack, listRegionPackFiles, regionContext } from '@/modules/regions/service';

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
    expect(String(node.checkedOn).length).toBeGreaterThan(0);
    if (node.certainty === 'official' || node.certainty === 'reported') {
      expect(isRecord(node.source), `${file} statement needs a source`).toBe(
        true,
      );
      const source = node.source as Record<string, unknown>;
      expect(typeof source.title).toBe('string');
      expect(String(source.title).trim().length).toBeGreaterThan(0);
      expect(typeof source.url).toBe('string');
      expect(String(source.url)).toMatch(/^https:\/\//);
    } else {
      expect(node.source, `${file} general statement must have null source`).toBe(
        null,
      );
    }
  }
  for (const value of Object.values(node)) {
    assertStatementRule(value, file);
  }
}

describe('regional packs', () => {
  it('follows the statement source rule in every pack file', () => {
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
      assertStatementRule(raw, fileName);
    }
  });

  it('gives every pack an Arabic electricity note', () => {
    for (const fileName of listRegionPackFiles()) {
      const raw = JSON.parse(
        fs.readFileSync(
          path.join(process.cwd(), 'content', 'regions', 'packs', fileName),
          'utf8',
        ),
      ) as Record<string, unknown>;
      const electricity = raw.electricity as Record<string, unknown>;
      expect(typeof electricity.notesAr, `${fileName} electricity.notesAr`).toBe(
        'string',
      );
      expect(String(electricity.notesAr).trim().length).toBeGreaterThan(0);
      expect(String(electricity.notesAr)).toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('contains the checked Jordan facts and local terms without inventing rules', () => {
    const raw = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'content', 'regions', 'packs', 'jo.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
    expect(raw.country).toBe('JO');
    expect(raw.currency).toBe('JOD');
    expect(raw.units).toBe('metric');
    const electricity = raw.electricity as Record<string, unknown>;
    expect(electricity.voltage).toBe(230);
    expect(electricity.frequency).toBe(50);
    expect(electricity.plugTypes).toEqual(['C', 'F', 'G']);
    expect(electricity.certainty).toBe('reported');
    expect(electricity.source).toEqual({
      title: 'WorldStandards: Power plug, socket and mains voltage in Jordan',
      url: 'https://www.worldstandards.eu/electricity/plug-voltage-by-country/jordan/',
    });
    expect(String(electricity.notes)).toMatch(/actual socket/i);

    const licensed = raw.licensedWork as Array<Record<string, unknown>>;
    expect(licensed).toHaveLength(1);
    expect(licensed[0]?.certainty).toBe('general');
    expect(licensed[0]?.ruleIds).toEqual(
      expect.arrayContaining([
        'gas_systems',
        'electrical_panel_meter_supply',
        'new_circuits_fixed_wiring',
        'grid_connection',
        'high_voltage_battery_solar_dc',
        'structural_work',
        'confined_spaces_wells_tanks',
      ]),
    );
    expect(String(licensed[0]?.rule)).toMatch(/licensed professional/i);

    const authorities = raw.authorities as Array<Record<string, unknown>>;
    expect(authorities.length).toBeGreaterThanOrEqual(5);
    const names = authorities.map((entry) => String(entry.name)).join(' ');
    expect(names).toMatch(/JSMO|Standards and Metrology/);
    expect(names).toMatch(/EMRC|Energy and Minerals/);
    expect(names).toMatch(/Jordan National Building Council/);
    expect(names).toMatch(/Ministry of Agriculture/);
    expect(names).toMatch(/Water Authority of Jordan/);
    for (const authority of authorities) {
      expect(authority.url).toBeNull();
      expect(authority.certainty).toBe('general');
      expect(authority.source).toBeNull();
    }

    const terms = raw.localTerms as Array<Record<string, unknown>>;
    expect(terms.length).toBeGreaterThanOrEqual(20);
    expect(terms.length).toBeLessThanOrEqual(40);
    const tap = terms.find((term) => term.key === 'tap');
    expect(tap).toBeDefined();
    expect(tap?.en).toBe('tap');
    expect(tap?.ar).toBe('صنبور');
    expect(tap?.local).toEqual(['حنفية']);
    expect(JSON.stringify(raw)).toMatch(/dunum/i);
    expect(JSON.stringify(raw)).not.toMatch(/\bprice\b|\bcost\b|\bJOD\s*price/i);
  });

  it('uses the generic pack plus currency and units for unknown countries and fills emergency data', () => {
    const jordan = getRegionPack('JO');
    expect(jordan.known).toBe(true);
    expect(jordan.currency).toBe('JOD');
    expect(jordan.currencyInfo.minorUnits).toBe(3);
    expect(jordan.emergency.known).toBe(true);
    expect(jordan.emergency.emergency).toBe('911');
    expect(jordan.notice).toBeNull();

    const us = getRegionPack('us');
    expect(us.known).toBe(false);
    expect(us.code).toBe('US');
    expect(us.name.en).toBe('United States');
    expect(us.currency).toBe('USD');
    expect(us.units).toBe('imperial');
    expect(us.notice?.en).toContain(
      'We do not have a checked country profile for United States yet',
    );
    expect(us.notice?.ar).toContain('الولايات المتحدة');

    const unknown = getRegionPack('ZZ');
    expect(unknown.known).toBe(false);
    expect(unknown.notice?.en).toContain('ZZ');
    const empty = getRegionPack(null);
    expect(empty.known).toBe(false);
    expect(empty.notice?.en).toContain('your country');
  });

  it('tells AI prompts the certainty of region facts without numeric specifications', () => {
    const known = regionContext({ country: 'JO' });
    const lines = known.split('\n').filter((line) => line.length > 0);
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line).toMatch(/^\[(official|reported|general)\]/);
    }
    expect(known).toMatch(/often sold as/i);
    expect(known).toMatch(/must be asked about locally/i);
    expect(known).toMatch(/socket/i);
    expect(known).not.toMatch(/[0-9]/);

    const unknown = regionContext({ country: null });
    expect(unknown).toMatch(/do not have a checked country profile/i);
    expect(unknown).not.toMatch(/[0-9]/);
    for (const line of unknown.split('\n')) {
      expect(line).toMatch(/^\[(official|reported|general)\]/);
    }
  });
});
