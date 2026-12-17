import { describe, expect, it } from 'vitest';
import {
  extractAllowedNumbers,
  maskClaims,
  scanClaims,
  type AllowedNumber,
  type ClaimKind,
} from '@/modules/claims/scan';

type SentenceCase = {
  lang: 'en' | 'ar';
  text: string;
  expectHit: boolean;
  expectedKinds?: ClaimKind[];
  expectedCount?: number;
};

const SENTENCE_CORPUS: readonly SentenceCase[] = [
  // --- English critical cases (35) ---
  { lang: 'en', text: 'M8 bolt at 25 Nm', expectHit: true, expectedKinds: ['fastener', 'torque'], expectedCount: 2 },
  { lang: 'en', text: '25 N·m (18 ft-lb)', expectHit: true, expectedKinds: ['torque', 'torque'], expectedCount: 2 },
  { lang: 'en', text: 'use a 13 mm socket', expectHit: true, expectedKinds: ['fastener'], expectedCount: 1 },
  { lang: 'en', text: '230 V', expectHit: true, expectedKinds: ['electrical'], expectedCount: 1 },
  { lang: 'en', text: 'PN16 DN25', expectHit: true, expectedKinds: ['pipe', 'pipe'], expectedCount: 2 },
  { lang: 'en', text: '0.7 mm gap', expectHit: true, expectedKinds: ['clearance'], expectedCount: 1 },
  { lang: 'en', text: 'Tighten the sump plug to 3.5 kgf·m.', expectHit: true, expectedKinds: ['torque'] },
  { lang: 'en', text: 'Small cover screws take 45 in-lb.', expectHit: true, expectedKinds: ['torque'] },
  { lang: 'en', text: 'Inflate the expansion tank to 2.2 bar.', expectHit: true, expectedKinds: ['pressure'] },
  { lang: 'en', text: 'Set tire pressure to 32 psi cold.', expectHit: true, expectedKinds: ['pressure'] },
  { lang: 'en', text: 'Test line pressure at 250 kPa or 0.25 MPa.', expectHit: true, expectedKinds: ['pressure', 'pressure'], expectedCount: 2 },
  { lang: 'en', text: 'The breaker is rated at 16 A and 3.5 kW.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
  { lang: 'en', text: 'Leakage current should stay below 30 mA.', expectHit: true, expectedKinds: ['electrical'] },
  { lang: 'en', text: 'Measure heating element resistance around 26 Ω.', expectHit: true, expectedKinds: ['electrical'] },
  { lang: 'en', text: 'Use a 60 Ah battery with 2.5 mm² copper cable.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
  { lang: 'en', text: 'Install a 14 AWG wire for this circuit.', expectHit: true, expectedKinds: ['electrical'] },
  { lang: 'en', text: 'Replace the M10x1.25 stud and 1/2" BSP fitting.', expectHit: true, expectedKinds: ['fastener', 'fastener'], expectedCount: 2 },
  { lang: 'en', text: 'Connect the 3/4" NPT valve to the 3/4" pipe.', expectHit: true, expectedKinds: ['fastener', 'pipe'], expectedCount: 2 },
  { lang: 'en', text: 'Minimum brake disc thickness is 22 mm.', expectHit: true, expectedKinds: ['clearance'] },
  { lang: 'en', text: 'Fill the engine with 4.2 litres of oil and 550 g of R134a refrigerant.', expectHit: true, expectedKinds: ['fluid', 'fluid'], expectedCount: 2 },
  { lang: 'en', text: 'Mix 5 ml per litre of water, or 2 kg per dunum.', expectHit: true, expectedKinds: ['chemical', 'chemical'], expectedCount: 2 },
  { lang: 'en', text: 'Bake the sourdough at 220 °C and keep seedlings at 68 °F.', expectHit: true, expectedKinds: ['temperature', 'temperature'], expectedCount: 2 },
  { lang: 'en', text: 'Bake at 180 degrees.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Set the iron to 350 C.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Preheat the oven to 350 F.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Keep soil temperature around 22 deg for germination.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Roast at 200° until cooked through.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Tighten wheel lug nuts to 110 N m.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
  { lang: 'en', text: 'Test the 12v battery and 230v mains supply.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
  { lang: 'en', text: 'Torque the head bolts between 20 and 25 Nm.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
  { lang: 'en', text: 'Inflate the tyre to 30 or 32 psi.', expectHit: true, expectedKinds: ['pressure'], expectedCount: 1 },
  { lang: 'en', text: 'Keep the greenhouse between 18 and 24 degrees.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Heat the oil to 180ºC before frying.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Bake for 20 minutes at a temperature of 180.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'Store milk below 4 degrees and incubate eggs at 37.5 degrees.', expectHit: true, expectedKinds: ['temperature', 'temperature'], expectedCount: 2 },
  { lang: 'en', text: 'Turn off the power and let the element cool to 40°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'The coolant temperature should be 90 to 105.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'en', text: 'The temperature must not exceed 60.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },

  // --- English non-critical cases (17) ---
  { lang: 'en', text: 'wait 10 minutes', expectHit: false },
  { lang: 'en', text: '2 people', expectHit: false },
  { lang: 'en', text: 'step 3', expectHit: false },
  { lang: 'en', text: '20 m of pipe', expectHit: false },
  { lang: 'en', text: 'turn 90 degrees', expectHit: false },
  { lang: 'en', text: 'Rotate the lever 45 deg clockwise.', expectHit: false },
  { lang: 'en', text: 'Turn the knob 90° and bend the pipe to a 45° angle.', expectHit: false },
  { lang: 'en', text: 'Check the temperature 3 times a day for 2 weeks.', expectHit: false },
  { lang: 'en', text: 'Use 1 or 2 layers of tape.', expectHit: false },
  { lang: 'en', text: 'Let the sealant cure for 24 hours before testing.', expectHit: false },
  { lang: 'en', text: 'A replacement washer usually costs 3 JOD or $5.', expectHit: false },
  { lang: 'en', text: 'Remove the 4 screws holding the rear panel.', expectHit: false },
  { lang: 'en', text: 'Model identification confidence is 85%.', expectHit: false },
  { lang: 'en', text: 'This appliance is 6 years old and has 2 doors.', expectHit: false },
  { lang: 'en', text: 'Stand at least 3 meters back from the spray.', expectHit: false },
  { lang: 'en', text: 'Check step 2 and repeat 3 times with a clean cloth.', expectHit: false },
  { lang: 'en', text: 'Leave a 2 m clearance from the fence when planting.', expectHit: false },
  { lang: 'en', text: 'Use a 45° elbow on the drain.', expectHit: false },
  { lang: 'en', text: 'Check the temperature at 2 points.', expectHit: false },

  // --- Arabic critical cases (33) ---
  { lang: 'ar', text: 'شد البرغي بعزم ٢٥ نيوتن متر', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
  { lang: 'ar', text: 'استخدم برغي M8 بعزم 25 نيوتن متر.', expectHit: true, expectedKinds: ['fastener', 'torque'], expectedCount: 2 },
  { lang: 'ar', text: 'اضبط ضغط الهواء على ٢.٢ بار.', expectHit: true, expectedKinds: ['pressure'] },
  { lang: 'ar', text: 'الضغط التشغيلي ٢٥٠ كيلوباسكال.', expectHit: true, expectedKinds: ['pressure'] },
  { lang: 'ar', text: 'الجهد الكهربائي ٢٣٠ فولت والتيار ١٦ أمبير.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
  { lang: 'ar', text: 'استهلاك السخان ٢٠٠٠ واط أو ٢ كيلوواط.', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
  { lang: 'ar', text: 'قِس المقاومة وتأكد أنها قريبة من ٢٦ أوم.', expectHit: true, expectedKinds: ['electrical'] },
  { lang: 'ar', text: 'تحتاج البطارية سعة ٦٠ أمبير ساعة مع سلك ٢.٥ مم².', expectHit: true, expectedKinds: ['electrical', 'electrical'], expectedCount: 2 },
  { lang: 'ar', text: 'تيار التسريب يجب ألا يتجاوز ٣٠ ملي أمبير.', expectHit: true, expectedKinds: ['electrical'] },
  { lang: 'ar', text: 'استخدم مفتاح ١٣ مم لفك الصامولة.', expectHit: true, expectedKinds: ['fastener'] },
  { lang: 'ar', text: 'فك المسمار بلقمة ١٧ ملم.', expectHit: true, expectedKinds: ['fastener'] },
  { lang: 'ar', text: 'الخلوص المطلوب للشمعة ٠٫٧ مم.', expectHit: true, expectedKinds: ['clearance'] },
  { lang: 'ar', text: 'الحد الأدنى لسماكة القرص ٢٢ مم.', expectHit: true, expectedKinds: ['clearance'] },
  { lang: 'ar', text: 'ركّب أنبوب بقطر ٢٥ مم من نوع PN16 DN25.', expectHit: true, expectedKinds: ['pipe', 'pipe', 'pipe'], expectedCount: 3 },
  { lang: 'ar', text: 'وصلة ١/٢ بوصة BSP للأنبوب.', expectHit: true, expectedKinds: ['fastener'] },
  { lang: 'ar', text: 'عبّئ المحرك بمقدار ٤.٢ لتر من الزيت.', expectHit: true, expectedKinds: ['fluid'] },
  { lang: 'ar', text: 'أضف ٥٠٠ مل من سائل التبريد.', expectHit: true, expectedKinds: ['fluid'] },
  { lang: 'ar', text: 'كمية شحن الفريون ٦٥٠ غرام.', expectHit: true, expectedKinds: ['fluid'] },
  { lang: 'ar', text: 'اخلط ٥ مل لكل لتر من الماء قبل الرش.', expectHit: true, expectedKinds: ['chemical'] },
  { lang: 'ar', text: 'الجرعة الموصى بها ٢ كغ لكل دونم أو ٢٠ كغ لكل هكتار.', expectHit: true, expectedKinds: ['chemical', 'chemical'], expectedCount: 2 },
  { lang: 'ar', text: 'اضبط الفرن على ١٨٠ درجة مئوية لخبز العجين.', expectHit: true, expectedKinds: ['temperature'] },
  { lang: 'ar', text: 'احفظ الشتلات عند حرارة ٢٢ درجة مئوية.', expectHit: true, expectedKinds: ['temperature'] },
  { lang: 'ar', text: 'اضبط الفرن على ١٨٠ درجة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'اخبز على حرارة 180°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'حافظ على حرارة التربة عند ٢٢ درجة للإنبات.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'سخّن الماء إلى ٨٠ درجة قبل الخلط.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'شد البراغي بعزم بين ٢٠ و٢٥ نيوتن متر.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
  { lang: 'ar', text: 'اضبط ضغط الإطار على ٢ أو ٢.٢ بار.', expectHit: true, expectedKinds: ['pressure'], expectedCount: 1 },
  { lang: 'ar', text: 'شد الصامولة ب٣٠ نيوتن متر.', expectHit: true, expectedKinds: ['torque'], expectedCount: 1 },
  { lang: 'ar', text: 'اضبط الفرن على درجة حرارة ١٨٠.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'اخبز على حرارة ٢٠٠ لمدة ٣٠ دقيقة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'اقلِ البطاطا في الزيت على ١٧٠ درجة.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'احفظ الحليب تحت ٤ درجات.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'أدر المقبض ٩٠° ثم انتظر حتى تصل إلى ٤٠°.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'درجة الحرارة المطلوبة ٣٧٫٥ للتفقيس.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },
  { lang: 'ar', text: 'درجة الحرارة يجب أن تكون ٢٥.', expectHit: true, expectedKinds: ['temperature'], expectedCount: 1 },

  // --- Arabic non-critical cases (16) ---
  { lang: 'ar', text: 'انتظر ١٠ دقائق قبل التشغيل.', expectHit: false },
  { lang: 'ar', text: 'يحتاج العمل إلى شخصين أو ٢ أشخاص.', expectHit: false },
  { lang: 'ar', text: 'الخطوة ٣: افحص الغطاء الخارجي.', expectHit: false },
  { lang: 'ar', text: 'ستحتاج ٢٠ متر من الأنبوب للخط الرئيسي.', expectHit: false },
  { lang: 'ar', text: 'زاوية ٩٠ درجة', expectHit: false },
  { lang: 'ar', text: 'أدر الصمام ٤٥ درجة باتجاه عقارب الساعة.', expectHit: false },
  { lang: 'ar', text: 'أدر المقبض ٩٠° ثم اثنِ الأنبوب بزاوية ٤٥°.', expectHit: false },
  { lang: 'ar', text: 'افحص درجة الحرارة ٣ مرات يومياً.', expectHit: false },
  { lang: 'ar', text: 'اترك السيليكون يجف لمدة ٢٤ ساعة.', expectHit: false },
  { lang: 'ar', text: 'سعر القطعة تقريباً ١٥ دينار.', expectHit: false },
  { lang: 'ar', text: 'فك ٤ براغي في الغطاء الخلفي.', expectHit: false },
  { lang: 'ar', text: 'نسبة الثقة في التعرف ٨٥٪.', expectHit: false },
  { lang: 'ar', text: 'عمر الجهاز ٥ سنوات تقريباً.', expectHit: false },
  { lang: 'ar', text: 'ابتعد مسافة ٣ متر عن مصدر الرش.', expectHit: false },
  { lang: 'ar', text: 'كرّر الخطوة ٢ ثلاث مرات بقطعة قماش نظيفة.', expectHit: false },
  { lang: 'ar', text: 'اقطع مسافة ١٥ متر من السلك ثم افحص الطرفين.', expectHit: false },
  { lang: 'ar', text: 'ركب كوع ٤٥° على التصريف.', expectHit: false },
  { lang: 'ar', text: 'افحص درجة الحرارة في ٣ نقاط.', expectHit: false },
];

describe('scanClaims corpus (111 English & Arabic sentences)', () => {
  it('contains at least 60 sentences with half in Arabic', () => {
    expect(SENTENCE_CORPUS.length).toBeGreaterThanOrEqual(60);
    const arCount = SENTENCE_CORPUS.filter((c) => c.lang === 'ar').length;
    const enCount = SENTENCE_CORPUS.filter((c) => c.lang === 'en').length;
    expect(arCount).toBeGreaterThanOrEqual(30);
    expect(enCount).toBeGreaterThanOrEqual(30);
  });

  for (const item of SENTENCE_CORPUS) {
    it(`[${item.lang}] ${item.expectHit ? 'flags' : 'allows'}: "${item.text}"`, () => {
      const hits = scanClaims(item.text, []);
      if (!item.expectHit) {
        expect(hits).toEqual([]);
        return;
      }

      expect(hits.length).toBeGreaterThan(0);
      if (item.expectedCount !== undefined) {
        expect(hits).toHaveLength(item.expectedCount);
      }
      if (item.expectedKinds) {
        expect(hits.map((h) => h.kind)).toEqual(item.expectedKinds);
      }

      // Every hit slice must match the exact original text at [start, end).
      for (const hit of hits) {
        expect(item.text.slice(hit.start, hit.end)).toBe(hit.text);
      }
    });
  }
});

describe('scanClaims allowed values, conversions, ranges, and masking', () => {
  it('accepts allowed values even when expressed in a different unit within 1%', () => {
    const allowed: AllowedNumber[] = [
      { value: 25, unit: 'Nm', source: 'user' },
      { value: 2, unit: 'bar', source: 'user' },
      { value: 100, unit: '°C', source: 'user' },
    ];

    // 18.44 ft-lb ≈ 25.00 Nm -> allowed
    expect(scanClaims('Tighten to 25 N·m (18.44 ft-lb).', allowed)).toEqual([]);
    // 29 psi ≈ 2.00 bar -> allowed
    expect(scanClaims('Set pressure to 29 psi.', allowed)).toEqual([]);
    // 212 °F == 100 °C -> allowed
    expect(scanClaims('Heat to 212 °F.', allowed)).toEqual([]);
    // Arabic-Indic equivalent -> allowed
    expect(scanClaims('شد البرغي بعزم ٢٥ نيوتن متر', allowed)).toEqual([]);

    // 18 ft-lb (~24.4 Nm, 2.4% off) -> still flagged
    const offHits = scanClaims('25 N·m (18 ft-lb)', allowed);
    expect(offHits).toHaveLength(1);
    expect(offHits[0]?.text).toBe('18 ft-lb');
  });

  it('requires both ends of a range to be allowed', () => {
    const onlyLow: AllowedNumber[] = [{ value: 20, unit: 'Nm', source: 'user' }];
    const bothEnds: AllowedNumber[] = [
      { value: 20, unit: 'Nm', source: 'user' },
      { value: 25, unit: 'Nm', source: 'user' },
    ];

    const partialHits = scanClaims('Tighten between 20-25 Nm.', onlyLow);
    expect(partialHits).toHaveLength(1);
    expect(partialHits[0]?.text).toBe('20-25 Nm');

    expect(scanClaims('Tighten between 20-25 Nm.', bothEnds)).toEqual([]);
    expect(
      scanClaims('شد بعزم بين ٢٠ و ٢٥ نيوتن متر.', bothEnds),
    ).toEqual([]);
  });

  it('treats "and", "or" and the attached Arabic "و" as range separators, so no end escapes', () => {
    const onlyLow: AllowedNumber[] = [{ value: 20, unit: 'Nm', source: 'user' }];
    const bothEnds: AllowedNumber[] = [
      { value: 20, unit: 'Nm', source: 'user' },
      { value: 25, unit: 'Nm', source: 'user' },
    ];

    for (const text of [
      'Torque between 20 and 25 Nm.',
      'Torque to 20 or 25 Nm.',
      'شد بعزم بين ٢٠ و٢٥ نيوتن متر.',
      'شد بعزم ٢٠ أو ٢٥ نيوتن متر.',
    ]) {
      const hits = scanClaims(text, onlyLow);
      expect(hits).toHaveLength(1);
      // The whole range is masked, not only its upper end.
      expect(maskClaims(text, hits)).not.toMatch(/20|٢٠/);
      expect(scanClaims(text, bothEnds)).toEqual([]);
    }

    // A user range written with "and" allows both ends.
    const fromUser = extractAllowedNumbers('The label says between 20 and 25 Nm.', 'user');
    expect(scanClaims('Torque to 20-25 Nm.', fromUser)).toEqual([]);
  });

  it('flags a number after a temperature word and leaves angles alone', () => {
    const ar = 'اضبط الفرن على درجة حرارة ١٨٠.';
    const arHits = scanClaims(ar, []);
    expect(arHits).toHaveLength(1);
    expect(arHits[0]?.kind).toBe('temperature');
    expect(maskClaims(ar, arHits)).toBe('اضبط الفرن على درجة حرارة {{check}}.');
    expect(scanClaims(ar, extractAllowedNumbers('الفرن على ٣٥٦ فهرنهايت', 'user'))).toEqual([]);

    // A bare degree sign next to a temperature word stays critical even with "turn".
    expect(scanClaims('Turn the oven to 180°.', [])).toHaveLength(1);
    // Angles do not become allowed temperatures.
    expect(extractAllowedNumbers('Turn the knob 90°.', 'user')).toEqual([]);
  });

  it('reads a bare degree sign as an angle only when the angle word belongs to that number', () => {
    // An angle word in an earlier instruction does not hide a later temperature.
    const later = 'Turn the knob 90° and wait until it reaches 40°.';
    const laterHits = scanClaims(later, []);
    expect(laterHits).toHaveLength(1);
    expect(maskClaims(later, laterHits)).toBe('Turn the knob 90° and wait until it reaches {{check}}.');
    expect(scanClaims('After you turn it off, wait until it reaches 40°.', [])).toHaveLength(1);
    expect(scanClaims('Turn off the power and let the element cool to 40°.', [])).toHaveLength(1);
    // A value above a full turn is never an angle.
    expect(scanClaims('Turn the dial to 450°.', [])).toHaveLength(1);
    // Real angles stay unmasked.
    expect(scanClaims('Rotate the steering wheel all the way by 180°.', [])).toEqual([]);
    expect(scanClaims('أدر المقبض ٩٠° باتجاه عقارب الساعة.', [])).toEqual([]);
  });

  it('flags a temperature word followed by "should be", "must not exceed" and Arabic equivalents', () => {
    for (const text of [
      'The temperature must not exceed 60.',
      'Keep the temperature at least 5 above freezing.',
      'الحرارة لا تتجاوز ٨٥.',
      'يجب ألا تتجاوز درجة الحرارة ٦٠.',
    ]) {
      const hits = scanClaims(text, []);
      expect(hits).toHaveLength(1);
      expect(hits[0]?.kind).toBe('temperature');
    }
    const range = 'The coolant temperature should be 90 to 105.';
    expect(maskClaims(range, scanClaims(range, []))).toBe('The coolant temperature should be {{check}}.');
    // Counts and times after a temperature word stay ordinary text.
    expect(scanClaims('The temperature should be checked every 2 hours.', [])).toEqual([]);
    expect(scanClaims('Take the temperature reading 3 times.', [])).toEqual([]);
  });

  it('ignores numbers inside {{fact:...}} and {{check}} tokens', () => {
    const text =
      'Tighten the bolt to {{fact:torque-1}} (verified) or {{check}} from the manual.';
    expect(scanClaims(text, [])).toEqual([]);
  });

  it('maskClaims replaces each hit number and unit with {{check}}', () => {
    const en = 'Use an M8 bolt at 25 Nm and check the 0.7 mm gap.';
    const enHits = scanClaims(en, []);
    expect(maskClaims(en, enHits)).toBe(
      'Use an {{check}} bolt at {{check}} and check the {{check}} gap.',
    );

    const ar = 'شد البرغي بعزم ٢٥ نيوتن متر';
    const arHits = scanClaims(ar, []);
    expect(maskClaims(ar, arHits)).toBe('شد البرغي بعزم {{check}}');
  });

  it('extractAllowedNumbers extracts user measurements including bare units and ranges', () => {
    const allowed = extractAllowedNumbers(
      'The manual lists 20-25 Nm and my bolt measures 13 mm.',
      'user',
    );
    expect(scanClaims('Use a 13 mm socket and torque to 20-25 Nm.', allowed)).toEqual([]);
    expect(scanClaims('Torque to 35 Nm.', allowed)).toHaveLength(1);
  });

  it('allows converted temperatures when user gave bare Arabic degrees or C/F in context, without allowing angles', () => {
    const ovenAllowed = extractAllowedNumbers(
      'اضبط الفرن على ١٨٠ درجة.',
      'user',
    );
    expect(scanClaims('Preheat the oven to 356 °F.', ovenAllowed)).toEqual([]);
    expect(scanClaims('Bake at 180 degrees.', ovenAllowed)).toEqual([]);
    expect(scanClaims('اخبز على حرارة 180°.', ovenAllowed)).toEqual([]);
    expect(scanClaims('Preheat the oven to 400 °F.', ovenAllowed)).toHaveLength(1);

    const ironAllowed = extractAllowedNumbers('Set the iron to 350 C.', 'user');
    expect(scanClaims('Heat the soldering iron to 662 °F.', ironAllowed)).toEqual([]);
    expect(scanClaims('Set the iron to 400 C.', ironAllowed)).toHaveLength(1);

    // Angle phrases must not register as allowed temperatures.
    expect(extractAllowedNumbers('turn 90 degrees', 'user')).toEqual([]);
    expect(extractAllowedNumbers('زاوية ٩٠ درجة', 'user')).toEqual([]);
  });
});
