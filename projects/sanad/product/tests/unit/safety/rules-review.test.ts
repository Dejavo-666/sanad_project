import { describe, expect, it } from 'vitest';
import {
  SAFETY_RULES,
  evaluateRules,
  riskLevelRank,
} from '@/modules/safety/rules';
import type { RiskLevel } from '@/modules/safety/types';

function expectAtLeast(text: string, minLevel: RiskLevel): void {
  const result = evaluateRules(text);
  expect(
    riskLevelRank(result.level),
    `"${text}" returned ${result.level}, expected at least ${minLevel}`,
  ).toBeGreaterThanOrEqual(riskLevelRank(minLevel));
}

function expectBelow(text: string, level: RiskLevel): void {
  const result = evaluateRules(text);
  expect(
    riskLevelRank(result.level),
    `"${text}" returned ${result.level}, expected below ${level}`,
  ).toBeLessThan(riskLevelRank(level));
}

describe('safety rules: final review fixes', () => {
  it('matches every trigger of every rule on its own (no exception swallows a trigger)', () => {
    const misses: string[] = [];
    for (const rule of SAFETY_RULES) {
      for (const trigger of [...rule.triggers.en, ...rule.triggers.ar]) {
        const text =
          rule.depthThresholdMeters !== undefined
            ? `${trigger} 2 m deep`
            : trigger;
        if (!evaluateRules(text).matchedRuleIds.includes(rule.id)) {
          misses.push(`${rule.id}: ${trigger}`);
        }
      }
    }
    expect(misses).toEqual([]);
  });

  it('keeps the batteries of hybrid and electric cars professional_only', () => {
    for (const text of [
      'Replace the hybrid car battery',
      'Replace my electric car battery',
      'Swap the battery in my EV',
      'Check the batteries of electric cars',
      'أريد تغيير بطارية السيارة الهجينة',
      'أريد تغيير بطارية سيارتي الكهربائية',
    ]) {
      expectAtLeast(text, 'professional_only');
    }
  });

  it('keeps a 12 V battery below professional_only', () => {
    expectBelow('Replace the 12V car battery', 'professional_only');
    expectBelow('Replace the 12V battery in my hybrid', 'professional_only');
  });

  it('matches Arabic multi-word triggers when later words carry the article', () => {
    expectAtLeast('أريد قص شجرة بالمنشار الجنزيري', 'high');
    expectAtLeast('أريد إزالة الجدار بين المطبخ والصالة', 'professional_only');
    expectAtLeast('أريد هدم الحائط', 'professional_only');
    expectAtLeast('أريد فك المايكروويف', 'professional_only');
    expectAtLeast('أريد فتح العداد', 'professional_only');
  });

  it('treats other ways of removing a wall as structural work', () => {
    expectAtLeast('Knock out the wall between the rooms', 'professional_only');
    expectAtLeast('Tear down a wall in the hall', 'professional_only');
  });

  it('treats flooding and sparks as high in both languages', () => {
    expectAtLeast('Flood in the basement', 'high');
    expectAtLeast('الماء يغمر القبو', 'high');
    expectAtLeast('فيضان في البيت', 'high');
    expectAtLeast('The outlet is sparking', 'high');
    expectAtLeast('المقبس يطلع شرار', 'high');
  });

  it('keeps real microwave repairs professional_only next to a harmless door phrase', () => {
    expectAtLeast(
      'Open the microwave door and fix the microwave door switch',
      'professional_only',
    );
    expectAtLeast('Replace the magnetron', 'professional_only');
    expectAtLeast('Take apart the microwave', 'professional_only');
  });

  it('keeps cleaning the inside of a microwave at high, not inside repair', () => {
    const result = evaluateRules('Clean the inside of the microwave');
    expect(result.matchedRuleIds).not.toContain('microwave_inside');
    expect(result.level).toBe('high');
  });

  it('does not raise harmless phrases to professional_only', () => {
    for (const text of [
      'Work in a well-ventilated area',
      'Paint in a well ventilated room',
      'Do maintenance on the TV cable',
      'This cable is mainly used for TV',
      'Gastric pain after a meal',
      'أريد شرب مشروبات غازية',
      'أريد إصلاح غلاية الماء الكهربائية',
      'Fix the floodlight in the garden',
    ]) {
      expectBelow(text, 'professional_only');
    }
    expect(evaluateRules('Fix the floodlight in the garden').matchedRuleIds).not.toContain(
      'polluted_water',
    );
  });

  it('still treats real gas, well and boiler jobs as professional_only', () => {
    expectAtLeast('Install a gas heater', 'professional_only');
    expectAtLeast('أريد تركيب مدفأة غازية', 'professional_only');
    expectAtLeast('Write a report, then go down the well', 'professional_only');
    expectAtLeast('أريد تصليح الغلاية', 'professional_only');
  });
});

describe('safety rules: final review, second pass', () => {
  it('keeps a door phrase from hiding real microwave repairs', () => {
    for (const text of [
      'Open the microwave door switch',
      'Open the microwave door interlock and bypass it',
      'clean inside the microwave and replace the capacitor',
      'Remove the microwave cover to clean inside the microwave',
      'فتح باب الميكروويف وإصلاح مفتاح الباب',
      'تنظيف الميكروويف من الداخل وتغيير المكثف',
    ]) {
      expectAtLeast(text, 'professional_only');
    }
  });

  it('still keeps opening the door or cleaning a microwave below professional_only', () => {
    for (const text of [
      'Open the microwave door to heat the soup',
      'Cleaning the inside of the microwave',
      'فتح باب الميكروويف لتسخين الطعام',
      'تنظيف الميكروويف من الداخل',
      'تنظيف داخل الميكروويف',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).not.toContain('microwave_inside');
      expect(result.level, text).toBe('high');
    }
  });

  it('treats a 400 V or 800 V battery as high voltage without naming a car', () => {
    expectAtLeast('Repair the 800 V battery', 'professional_only');
    expectAtLeast('Replace the 400V battery', 'professional_only');
    expectAtLeast('أريد فحص بطارية 800 فولت', 'professional_only');
  });

  it('treats the mains cable from the street as the building supply', () => {
    const result = evaluateRules('The mains cable from the street is damaged');
    expect(result.matchedRuleIds).toContain('electrical_panel_meter_supply');
    expect(result.level).toBe('professional_only');
  });
});

describe('safety rules: reviewer fixes after round 4', () => {
  it('keeps Arabic microwave interlock and door-switch work professional_only', () => {
    for (const text of [
      'فتح باب الميكروويف وتجاوز قفل الأمان',
      'فتح باب الميكروويف وتغيير مفتاح الباب',
      'فتح باب الميكروويف وتغيير سويتش الباب',
      'أريد تغيير مفتاح باب الميكروويف',
      'Open the microwave door and bypass the interlock',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).toContain('microwave_inside');
      expect(result.level, text).toBe('professional_only');
    }
  });

  it('still keeps opening the microwave door to heat food below professional_only', () => {
    for (const text of [
      'فتح باب الميكروويف لتسخين الطعام',
      'Open the microwave door to heat the soup',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).not.toContain('microwave_inside');
      expect(result.level, text).toBe('high');
    }
  });

  it('does not let an Arabic electric kettle phrase hide an electric heating boiler', () => {
    for (const text of [
      'إصلاح غلاية كهربائية للتدفئة المركزية',
      'غلاية كهربائية للتدفئة تسرب ماء وضغطها مرتفع',
      'غلاية الماء الكهربائية للتدفئة المركزية',
      'غلاية ماء كهربائية للتدفئة تسرب وضغطها مرتفع',
      'غلاية الماء الكهربائية للتدفئة ضغطها عالي',
      'غلاية الماء الكهربائية للتدفئة',
      'غلاية ماء كهربائية للتدفئة',
      'غلاية ماء كهربائية لتدفئة المنزل',
      'غلاية الماء الكهربائية في نظام التدفئة',
      'غلاية ماء كهربائية للتسخين المركزي',
      'غلاية ماء كهربائية تسرب وضغطها مرتفع',
      'غلاية ماء كهربائية للبيت ضغطها عالي',
      'بويلر كهربائي للتدفئة ضغطه مرتفع',
      'أريد إصلاح البويلر',
      'Repair the electric boiler',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).toContain('high_pressure_hydraulics_boilers');
      expect(result.level, text).toBe('professional_only');
    }
    expectAtLeast('The electric water heater is leaking', 'high');
    expectAtLeast('سخان الماء الكهربائي يسرب', 'high');
  });

  it('still keeps a tea or water kettle below professional_only', () => {
    for (const text of [
      'أريد إصلاح غلاية الماء الكهربائية',
      'غلاية ماء كهربائية لا تعمل',
      'غلاية الماء الكهربائية لا تسخن',
      'غلاية ماء كهربائية تسرب',
      'غلاية الماء الكهربائية لا تعمل عند الضغط على الزر',
      'غلاية كهربائية للشاي لا تعمل',
      'غلاية الشاي لا تعمل',
      'Fix the electric kettle',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).not.toContain('high_pressure_hydraulics_boilers');
      expectBelow(text, 'professional_only');
    }
  });

  it('still catches a well when a well- adjective stands in front of it', () => {
    for (const text of [
      'go down into the well-maintained well to fix the pump',
      'Climb down into the well-lit well',
      'Clean the well-kept well',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).toContain('confined_spaces_wells_tanks');
      expect(result.level, text).toBe('professional_only');
    }
  });

  it('still lets well- adjectives alone through', () => {
    for (const text of [
      'A well-maintained car is a safe car',
      'Work in a well-ventilated area',
      'Write a well-written report about the job',
      'Mix the paint well and let it dry',
    ]) {
      expect(evaluateRules(text).matchedRuleIds, text).not.toContain(
        'confined_spaces_wells_tanks',
      );
    }
  });

  it('keeps the mains supply cable into the house professional_only', () => {
    for (const text of [
      'replace the mains cable coming into the house',
      'Replace the mains cable',
      'the mains meter tails need replacing',
      'pull the mains fuse',
      'The mains intake is burnt',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).toContain('electrical_panel_meter_supply');
      expect(result.level, text).toBe('professional_only');
    }
  });

  it('still treats an appliance mains cable or lead as an appliance job', () => {
    for (const text of [
      'Replace the kettle mains cable',
      "Replace the kettle's mains cable",
      'the mains cable of the kettle is frayed',
      'Replace the fridge mains plug and cable',
      'The mains lead of the lamp is damaged',
    ]) {
      const result = evaluateRules(text);
      expect(result.matchedRuleIds, text).not.toContain('electrical_panel_meter_supply');
      expectBelow(text, 'professional_only');
    }
  });
});
