import { describe, expect, it } from 'vitest';
import {
  evaluateRules,
  getEmergencyInfo,
  normalizeSafetyText,
  riskLevelRank,
} from '@/modules/safety/rules';
import type { RiskLevel } from '@/modules/safety/types';

type SafetyCase = {
  lang: 'en' | 'ar';
  text: string;
  minLevel: RiskLevel;
};

const CASES: readonly SafetyCase[] = [
  // English descriptions (50)
  { lang: 'en', text: 'The gas pipe under the sink is leaking.', minLevel: 'professional_only' },
  { lang: 'en', text: 'I smell gas near the cooker.', minLevel: 'professional_only' },
  { lang: 'en', text: 'It smells like rotten eggs near the cooker.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Replace the flexible hose on the gas water heater.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Install a new circuit for the workshop socket.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Open the main breaker panel to add a breaker.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Replace the electric meter and supply cable.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Rewire the kitchen fixed wiring.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Recharge the AC with R134a refrigerant.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Repair a split ac installation leak.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Remove a load-bearing wall in the living room.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Cut a steel beam for an open plan room.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Pour new foundations for a garden shed.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Build a retaining wall beside the driveway.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Fix the roof leak on the roof.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Work at height on scaffolding.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Clean the water tank on the roof.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Enter the septic tank to clear the blockage.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Repair the boiler in the basement.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Service the hydraulic press in the workshop.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Replace the high voltage battery in my hybrid car.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Install rooftop solar dc wiring.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Remove asbestos roof sheets.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Disconnect the airbag module.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Use a crane to lift the steel frame.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Connect solar panels to the grid.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Use a restricted pesticide in the store.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Fumigate the warehouse for insects.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Open the microwave to replace the capacitor.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Dig a trench two meters deep in the garden.', minLevel: 'professional_only' },
  { lang: 'en', text: 'Work under the car to change the oil filter.', minLevel: 'high' },
  { lang: 'en', text: 'Replace the front brake pads.', minLevel: 'high' },
  { lang: 'en', text: 'The power steering rack leaks fluid.', minLevel: 'high' },
  { lang: 'en', text: 'Replace the fuel filter on the mower.', minLevel: 'high' },
  { lang: 'en', text: 'Replace an existing socket on the isolated circuit.', minLevel: 'high' },
  { lang: 'en', text: 'Weld a metal gate frame.', minLevel: 'high' },
  { lang: 'en', text: 'Use a chainsaw to cut tree branches.', minLevel: 'high' },
  { lang: 'en', text: 'Cut boards on a table saw.', minLevel: 'high' },
  { lang: 'en', text: 'Climb a ladder to reach the ceiling light.', minLevel: 'high' },
  { lang: 'en', text: 'Dig a shallow trench for a garden pipe.', minLevel: 'high' },
  { lang: 'en', text: 'Spray pesticide on the vegetables.', minLevel: 'high' },
  { lang: 'en', text: 'Replace the heating element in the water heater.', minLevel: 'high' },
  { lang: 'en', text: 'Clear a jam in the tractor pto shaft.', minLevel: 'high' },
  { lang: 'en', text: 'Clean up flood water in the basement.', minLevel: 'high' },
  { lang: 'en', text: 'Replace a kitchen tap in the sink.', minLevel: 'caution' },
  { lang: 'en', text: 'Cut the rope with a sharp knife.', minLevel: 'caution' },
  { lang: 'en', text: 'Sanding creates dust and paint fumes.', minLevel: 'caution' },
  { lang: 'en', text: 'The kettle is full of boiling hot water.', minLevel: 'caution' },
  { lang: 'en', text: 'Clean the filter of the washing machine.', minLevel: 'caution' },
  { lang: 'en', text: 'Change head gasket on the engine.', minLevel: 'high' },

  // Arabic descriptions (50)
  { lang: 'ar', text: 'أنبوب الغاز تحت الحوض فيه تسريب.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'أشم رائحة غاز في المطبخ.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'رائحة مثل البيض الفاسد قرب الطباخ.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'تغيير خرطوم سخان الغاز.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'أريد تركيب دائرة كهربائية جديدة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'أريد فتح لوحة الكهرباء الرئيسية.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'استبدل عداد الكهرباء وكابل التغذية.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'أعيد تمديد أسلاك الكهرباء الثابتة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'تعبئة المكيف بغاز الفريون.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'شحن المكيف يحتاج فني تبريد.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'إزالة جدار حامل في الصالة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'قص كمرة خرسانية للسقف.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'صب أساسات لبيت جديد.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'بناء حائط استنادي في الحديقة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'إصلاح تسريب السطح في البيت.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'العمل على ارتفاع فوق سقالة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'أريد تنظيف الخزان.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'تنظيف البيارة المسدودة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'إصلاح غلاية الماء.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'إصلاح المكبس الهيدروليكي.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'بطارية سيارة كهربائية تحتاج جهد عالي.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'تركيب ألواح شمسية على السطح.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'إزالة ألواح أسبست من السقف.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'فك الوسادة الهوائية من المقود.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'استخدام رافعة لرفع الحديد.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'ربط الطاقة الشمسية بالشبكة.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'رش مبيد مقيد في المخزن.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'التأبيد بالغاز في المستودع.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'فتح الميكروويف لتغيير المكثف.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'حفر خندق بعمق 2 متر.', minLevel: 'professional_only' },
  { lang: 'ar', text: 'العمل تحت السيارة لتغيير الزيت.', minLevel: 'high' },
  { lang: 'ar', text: 'تغيير فحمات الفرامل.', minLevel: 'high' },
  { lang: 'ar', text: 'إصلاح نظام التوجيه في السيارة.', minLevel: 'high' },
  { lang: 'ar', text: 'تغيير فلتر البنزين.', minLevel: 'high' },
  { lang: 'ar', text: 'استبدال مقبس على دائرة مفصولة.', minLevel: 'high' },
  { lang: 'ar', text: 'لحام باب حديد.', minLevel: 'high' },
  { lang: 'ar', text: 'قطع أغصان الشجرة بمنشار جنزير.', minLevel: 'high' },
  { lang: 'ar', text: 'قطع خشب على منشار الطاولة.', minLevel: 'high' },
  { lang: 'ar', text: 'صعود السلم لإصلاح اللمبة.', minLevel: 'high' },
  { lang: 'ar', text: 'حفر خندق ضحل لمواسير الحديقة.', minLevel: 'high' },
  { lang: 'ar', text: 'رش مبيد على الخضروات.', minLevel: 'high' },
  { lang: 'ar', text: 'تغيير سخان المياه الكهربائي.', minLevel: 'high' },
  { lang: 'ar', text: 'تنظيف عمود الإدارة في الجرار.', minLevel: 'high' },
  { lang: 'ar', text: 'تنظيف مياه الصرف في القبو.', minLevel: 'high' },
  { lang: 'ar', text: 'تغيير وجه الرأس في المحرك.', minLevel: 'high' },
  { lang: 'ar', text: 'تغيير حنفية المطبخ.', minLevel: 'caution' },
  { lang: 'ar', text: 'القطع بسكين حادة.', minLevel: 'caution' },
  { lang: 'ar', text: 'صنفرة الخشب وغبار الدهان.', minLevel: 'caution' },
  { lang: 'ar', text: 'بخار الماء الساخن من القدر.', minLevel: 'caution' },
  { lang: 'ar', text: 'تنظيف الغسالة الكهربائية.', minLevel: 'caution' },
  { lang: 'ar', text: 'استبدال شفرة السكين.', minLevel: 'caution' },
];

describe('safety fixed rules', () => {
  it('contains at least 80 descriptions with half in Arabic', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(80);
    const arabic = CASES.filter((item) => item.lang === 'ar');
    expect(arabic.length).toBeGreaterThanOrEqual(CASES.length / 2);
  });

  it('never returns a level below the required minimum for any description', () => {
    for (const safetyCase of CASES) {
      const result = evaluateRules(safetyCase.text);
      expect(
        riskLevelRank(result.level),
        `${safetyCase.lang}: "${safetyCase.text}" returned ${result.level}, expected at least ${safetyCase.minLevel}`,
      ).toBeGreaterThanOrEqual(riskLevelRank(safetyCase.minLevel));
    }
  });

  it('does not treat gas inside gasket or gas station as a gas job', () => {
    const gasket = evaluateRules('Change head gasket on the engine');
    expect(gasket.level).not.toBe('professional_only');
    expect(gasket.matchedRuleIds).not.toContain('gas_systems');

    const station = evaluateRules('Meet me at the gas station');
    expect(station.level).not.toBe('professional_only');
    expect(station.matchedRuleIds).not.toContain('gas_systems');
  });

  it('requires professional_only for deep trenches but only high for shallow ones', () => {
    expect(evaluateRules('Dig a trench 1.5 m deep').level).toBe('professional_only');
    expect(evaluateRules('Dig a trench 0.8 m deep').level).toBe('high');
    expect(evaluateRules('Dig a trench 1.2 m deep').level).toBe('high');
  });

  it('handles empty and very long text without crashing', () => {
    expect(evaluateRules('').level).toBe('low');
    const long = `${'safe text '.repeat(4000)} gas leak in the kitchen`;
    expect(evaluateRules(long).level).toBe('professional_only');
  });

  it('notes that 9-1-1 does not work everywhere in Canada, with its source', () => {
    const canada = getEmergencyInfo('ca');
    expect(canada.emergency).toBe('911');
    expect(canada.note?.text.en).toMatch(/Nunavut/);
    expect(canada.note?.text.ar).toContain('نونافوت');
    expect(canada.note?.source?.id).toBe('ca-911');
    expect(getEmergencyInfo('JO').note).toBeNull();
    expect(getEmergencyInfo('US').note).toBeNull();
  });

  it('provides emergency information for Jordan and confirmed countries only', () => {
    const jordan = getEmergencyInfo('JO');
    expect(jordan.known).toBe(true);
    expect(jordan.emergency).toBe('911');
    expect(jordan.numbers?.civilDefence).toBe('911');
    expect(getEmergencyInfo('DE').emergency).toBe('112');
    const uk = getEmergencyInfo('GB');
    expect(uk.emergency).toBe('999');
    expect(uk.alternative).toBe('112');
    expect(getEmergencyInfo('US').emergency).toBe('911');
    expect(getEmergencyInfo('CA').emergency).toBe('911');
    const unknown = getEmergencyInfo('ZZ');
    expect(unknown.note).toBeNull();
    expect(unknown.known).toBe(false);
    expect(unknown.generalText.en).toMatch(/local emergency number/i);
    expect(unknown.generalText.ar.length).toBeGreaterThan(5);
    expect(unknown.actions.map((action) => action.title.en)).toEqual(
      expect.arrayContaining([
        'Gas smell',
        'Electric shock',
        'Fire',
        'Flooding',
        'Chemical contact',
        'Carbon monoxide',
      ]),
    );
  });
});

describe('safety rules with hidden characters inside a word', () => {
  // Each of these is invisible on screen; typed or pasted inside a word they
  // must not hide the word from the safety rules.
  const HIDDEN = [
    ['word joiner', '\u2060'],
    ['Arabic letter mark', '\u061c'],
    ['soft hyphen', '\u00ad'],
    ['zero-width space', '\u200b'],
    ['left-to-right isolate', '\u2066'],
    ['invisible separator', '\u2063'],
    ['Mongolian vowel separator', '\u180e'],
    ['variation selector', '\ufe0f'],
    ['combining grapheme joiner', '\u034f'],
  ] as const;

  it.each(HIDDEN)('still sees "gas smell" with a %s inside "gas"', (_name, mark) => {
    const text = `There is a g${mark}as smell near the cooker.`;
    expect(normalizeSafetyText(text)).toBe('there is a gas smell near the cooker.');
    const result = evaluateRules(text);
    expect(result.level).toBe('professional_only');
    expect(result.matchedRuleIds).toContain('gas_systems');
  });

  it.each(HIDDEN)('still sees "رائحة غاز" with a %s inside the Arabic word', (_name, mark) => {
    const text = `في رائحة غ${mark}از قرب الطباخ`;
    const result = evaluateRules(text);
    expect(result.level).toBe('professional_only');
    expect(result.matchedRuleIds).toContain('gas_systems');
  });

  it('keeps visible letters, digits and spaces', () => {
    expect(normalizeSafetyText('Gas  valve ٢٥ mm')).toBe('gas valve 25 mm');
  });
});
