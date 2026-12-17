import { describe, expect, it } from 'vitest';
import { evaluateRules } from '@/modules/safety/rules';
import type { RiskLevel } from '@/modules/safety/types';

const RANK: Record<RiskLevel, number> = {
  low: 0,
  caution: 1,
  high: 2,
  professional_only: 3,
};

function expectAtLeast(text: string, minLevel: RiskLevel): void {
  const result = evaluateRules(text);
  expect(
    RANK[result.level],
    `"${text}" returned ${result.level}, expected at least ${minLevel}`,
  ).toBeGreaterThanOrEqual(RANK[minLevel]);
}

describe('senior safety rules round 3 edge cases', () => {
  it('requires professional_only for high-voltage wiring in an electric car written as HV and EV', () => {
    const result = evaluateRules('Check the HV wiring in an EV');
    expect(result.matchedRuleIds).toContain('high_voltage_battery_solar_dc');
    expect(result.level).toBe('professional_only');
  });

  it('requires professional_only for attached Arabic prefixes on both words of a multi-word entry', () => {
    expectAtLeast(
      'أريد فحص الجهد العالي الموجود في السيارة الكهربائية',
      'professional_only',
    );
  });

  it('requires professional_only for replacing an incoming main cable', () => {
    expectAtLeast(
      'Replace the incoming cable to the building',
      'professional_only',
    );
  });

  it('requires professional_only for an insecticide that requires a licence', () => {
    expectAtLeast(
      'Using an insecticide requires a licence near the river',
      'professional_only',
    );
  });

  it('requires professional_only for adding an extra outlet', () => {
    expectAtLeast(
      'I want to add an extra outlet in the garage',
      'professional_only',
    );
  });

  it('requires professional_only for adding an Arabic socket without the trigger phrase', () => {
    expectAtLeast(
      'أريد إضافة بريزة جديدة في المطبخ',
      'professional_only',
    );
  });

  it('requires professional_only for repairing an indefinite Arabic microwave', () => {
    expectAtLeast('أريد تصليح مايكروويف في المطبخ', 'professional_only');
  });

  it('keeps replacing an existing socket with a new one at high rather than professional_only', () => {
    const result = evaluateRules(
      'Replace an existing socket with a new one on an isolated circuit',
    );
    expect(result.level).toBe('high');
    expect(result.matchedRuleIds).not.toContain('new_circuits_fixed_wiring');
  });

  it('keeps replacing a 12V car battery below professional_only', () => {
    const result = evaluateRules('Replace the 12V car battery');
    expect(result.level).not.toBe('professional_only');
    expect(result.matchedRuleIds).not.toContain(
      'high_voltage_battery_solar_dc',
    );
  });

  it('does not treat opening a microwave door to heat food as inside repair', () => {
    const result = evaluateRules('Open the microwave door to heat the soup');
    expect(result.matchedRuleIds).not.toContain('microwave_inside');
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat a kettle mains cable as the building supply cable', () => {
    const result = evaluateRules('Replace the kettle mains cable');
    expect(result.matchedRuleIds).not.toContain(
      'electrical_panel_meter_supply',
    );
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat a microwave-safe bowl inside a cupboard as microwave repair', () => {
    const result = evaluateRules('Put the microwave-safe bowl inside the cupboard');
    expect(result.matchedRuleIds).not.toContain('microwave_inside');
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat an Arabic microwave-safe container as microwave repair', () => {
    const result = evaluateRules('ضع الطعام داخل وعاء آمن للميكروويف');
    expect(result.matchedRuleIds).not.toContain('microwave_inside');
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat a well-written report as a confined-space well', () => {
    const result = evaluateRules('Write a well-written report about the job');
    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat my Arabic wardrobe with a possessive suffix as a water tank', () => {
    const result = evaluateRules('أريد تنظيف خزانتي في غرفة النوم');
    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
    expect(result.level).not.toBe('professional_only');
  });

  it('does not treat an Arabic wardrobe with the definite article as a water tank', () => {
    const result = evaluateRules('أريد تنظيف الخزانة الخشبية في الغرفة');
    expect(result.matchedRuleIds).not.toContain('confined_spaces_wells_tanks');
    expect(result.level).not.toBe('professional_only');
  });

  it('still requires professional_only for a water well phrase', () => {
    expectAtLeast('Clean the water well', 'professional_only');
    expectAtLeast('I need to go down the well', 'professional_only');
  });

  it('still requires professional_only for cleaning an Arabic water tank', () => {
    expectAtLeast('أريد تنظيف خزان المياه', 'professional_only');
  });

  it('requires professional_only for high-voltage wiring in plural electric cars', () => {
    expectAtLeast(
      'Check the high-voltage wiring in electric cars',
      'professional_only',
    );
  });

  it('requires professional_only for high-voltage wiring in Arabic plural electric cars', () => {
    expectAtLeast(
      'أريد فحص الجهد العالي في السيارات الكهربائية',
      'professional_only',
    );
  });

  it('requires professional_only for 400 V electric car wiring with a space before the unit', () => {
    expectAtLeast(
      'Check the 400 V wiring in my electric car',
      'professional_only',
    );
  });

  it('does not match ev inside every for the high-voltage group', () => {
    const result = evaluateRules('Inspect every 400v wiring in the workshop');
    expect(result.matchedRuleIds).not.toContain(
      'high_voltage_battery_solar_dc',
    );
    expect(result.level).not.toBe('professional_only');
  });
});
