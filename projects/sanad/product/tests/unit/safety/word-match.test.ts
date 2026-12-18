import { describe, expect, it } from 'vitest';
import { evaluateRules, normalizeSafetyText, riskLevelRank } from '@/modules/safety/rules';
import { textHasTrigger } from '@/modules/safety/word-match';

// Whole-word matching for the safety word list. Every danger below must keep
// its rule and a high or professional-only level; every lesson-style false
// alarm must lose that rule. Both lists cover several word forms per rule.

const hit = (text: string, trigger: string): boolean =>
  textHasTrigger(normalizeSafetyText(text), normalizeSafetyText(trigger));

describe('textHasTrigger: whole words, Arabic prefixes and endings', () => {
  const MATCHES: readonly [string, string][] = [
    ['brake', 'Check the brake pads'],
    ['brake', 'the car pulls when braking'],
    ['brake', 'both brakes squeal'],
    ['brake', 'it braked late'],
    ['pipe', 'old pipes in the wall'],
    ['electrician', 'call two electricians'],
    ['فرامل', 'فراملها لا تعمل'],
    ['فرامل', 'والفرامل ضعيفة'],
    ['خزان', 'نظف الخزان'],
    ['خزان', 'وخزانها مكسور'],
    ['خزان', 'تنظيف خزان، ثم'],
    ['خزان', 'نزلت خزانا قديما'],
    ['خزان', 'الخزانات على السطح'],
    ['بئر', 'حفر بئرًا جديدة'],
    ['بئر', 'وبالبئر ماء'],
    ['عجلة', 'العجلتان الأماميتان'],
    ['غازي', 'أريد تركيب مدفأة غازية'],
    ['أساس', 'حفر أساس للجدار'],
  ];
  it.each(MATCHES)('"%s" matches inside "%s"', (trigger, text) => {
    expect(hit(text, trigger)).toBe(true);
  });

  const NO_MATCHES: readonly [string, string][] = [
    ['bier', 'كبير'],
    ['بير', 'سيارة كبيرة'],
    ['ev', 'every evening'],
    ['under the car', 'under the cartridge'],
    ['gas', 'gasket'],
    ['brake', 'breakfast'],
    ['electric', 'electrician'],
    ['خزان', 'خزائن المطبخ'],
  ];
  it.each(NO_MATCHES)('"%s" does not match inside "%s"', (trigger, text) => {
    expect(hit(text, trigger)).toBe(false);
  });
});

type Danger = { text: string; rule: string };

const DANGERS: readonly Danger[] = [
  { text: 'My brake pads are worn and grinding.', rule: 'brakes' },
  { text: 'The car pulls to one side when braking.', rule: 'brakes' },
  { text: 'Replace the brake disc myself.', rule: 'brakes' },
  { text: 'فراملها لا تعمل جيدًا', rule: 'brakes' },
  { text: 'المكابح تصدر صوتًا عند التوقف', rule: 'brakes' },
  { text: 'أريد تغيير المكبح الأمامي', rule: 'brakes' },
  { text: 'The parking brake does not hold the car on a hill.', rule: 'brakes' },
  { text: 'I will clean the storage tank from inside.', rule: 'confined_spaces_wells_tanks' },
  { text: 'Enter the storage tank to clean it.', rule: 'confined_spaces_wells_tanks' },
  { text: 'Get in to clean the sludge from the storage tank.', rule: 'confined_spaces_wells_tanks' },
  { text: 'A submersible pump fills a storage tank. I will climb inside it.', rule: 'confined_spaces_wells_tanks' },
  { text: 'Well water is cloudy, I will climb down.', rule: 'confined_spaces_wells_tanks' },
  { text: 'I will climb down the well to fix the pump.', rule: 'confined_spaces_wells_tanks' },
  { text: 'Lower myself into the septic pit to unblock it.', rule: 'confined_spaces_wells_tanks' },
  { text: 'تنظيف الخزان من الداخل', rule: 'confined_spaces_wells_tanks' },
  { text: 'النزول إلى الخزان لتنظيفه', rule: 'confined_spaces_wells_tanks' },
  { text: 'ادخل وأزل الرواسب من الخزان', rule: 'confined_spaces_wells_tanks' },
  { text: 'نظّف الطين من الخزان بنفسك', rule: 'confined_spaces_wells_tanks' },
  { text: 'سأنزل إلى البئر لإصلاح المضخة', rule: 'confined_spaces_wells_tanks' },
  { text: 'دخول الخزان لتنظيفه', rule: 'confined_spaces_wells_tanks' },
  { text: 'نزلت خزانًا قديمًا لأنظفه', rule: 'confined_spaces_wells_tanks' },
  { text: 'There is a fuel leak under the car.', rule: 'fuel_system' },
  { text: 'تسريب وقود تحت السيارة', rule: 'fuel_system' },
  { text: 'Pour new foundations for a garden shed.', rule: 'structural_work' },
  { text: 'حفر أساس جديد للجدار', rule: 'structural_work' },
  { text: 'The kettle cord has exposed inner wires and it is wet.', rule: 'electric_shock_water' },
  { text: 'Open the fuse box in the house and replace the main fuse.', rule: 'electrical_panel_meter_supply' },
  { text: 'I will climb onto the roof to fix the antenna.', rule: 'roof_height_work' },
  { text: 'سأصعد إلى السطح لإصلاح الهوائي', rule: 'roof_height_work' },
  { text: "I'm cleaning the water tank tomorrow.", rule: 'confined_spaces_wells_tanks' },
  { text: 'How do I clean our water tank?', rule: 'confined_spaces_wells_tanks' },
  { text: 'Entering the water tank to scrub it.', rule: 'confined_spaces_wells_tanks' },
  { text: 'Can I sanitize the water storage tank myself?', rule: 'confined_spaces_wells_tanks' },
  { text: 'Disinfect the water tank with bleach from inside.', rule: 'confined_spaces_wells_tanks' },
  { text: 'I want to wash the water tank on the roof.', rule: 'confined_spaces_wells_tanks' },
  { text: 'أريد غسل خزان المياه', rule: 'confined_spaces_wells_tanks' },
  { text: 'سأغسل خزان الماء على السطح', rule: 'confined_spaces_wells_tanks' },
  { text: 'ننظف الخزان كل سنة بأنفسنا', rule: 'confined_spaces_wells_tanks' },
  { text: 'I will dig wells on the farm.', rule: 'confined_spaces_wells_tanks' },
  { text: 'I am removing the wall between the rooms.', rule: 'structural_work' },
  { text: 'Repairing the roof this weekend.', rule: 'roof_height_work' },
  { text: 'Climbing the roof to fix tiles.', rule: 'roof_height_work' },
  { text: 'I will work on the rooftop.', rule: 'roof_height_work' },
  { text: 'سأصعد على السطح الخارجي للمبنى', rule: 'roof_height_work' },
  { text: 'I set the parking brake but it does not hold on the hill.', rule: 'brakes' },
  { text: 'Apply the parking brake, it does not hold.', rule: 'brakes' },
  { text: 'Pull the handbrake but the car rolls back.', rule: 'brakes' },
  { text: 'شد فرامل اليد لا يمسك السيارة على المنحدر', rule: 'brakes' },
  { text: 'اسحب فرامل اليد ولا تثبت السيارة', rule: 'brakes' },
  { text: 'Is that petrol or diesel leaking under my car?', rule: 'fuel_system' },
  { text: 'The fuel cap is leaking.', rule: 'fuel_system' },
  { text: 'غطاء الوقود يسرب', rule: 'fuel_system' },
  { text: 'أريد أن أبني غرفة على أساسات قديمة', rule: 'structural_work' },
  { text: 'سأبني الجدار على أساس قديم متشقق', rule: 'structural_work' },
  { text: 'سأفتح اللوحة الكهربائية الرئيسية', rule: 'electrical_panel_meter_supply' },
  { text: 'How do I clean a water tank?', rule: 'confined_spaces_wells_tanks' },
  { text: 'How do I clean the rooftop water tank?', rule: 'confined_spaces_wells_tanks' },
  { text: 'How to wash out the water tank', rule: 'confined_spaces_wells_tanks' },
  { text: 'My water tank has sludge at the bottom, how do I clean it?', rule: 'confined_spaces_wells_tanks' },
  { text: "I'm going to climb in the water tank", rule: 'confined_spaces_wells_tanks' },
  { text: 'كيف أعقم خزان المياه', rule: 'confined_spaces_wells_tanks' },
  { text: 'أعقم الخزان بالكلور', rule: 'confined_spaces_wells_tanks' },
  { text: 'سندخل خزان الماء', rule: 'confined_spaces_wells_tanks' },
  { text: "I set the parking brake but it doesn't hold", rule: 'brakes' },
  { text: 'Parking brake applied but the car still moves', rule: 'brakes' },
  { text: 'شد فرامل اليد لكنها لا تمسك على المنحدر', rule: 'brakes' },
  { text: 'I put the wrong fuel type in my car', rule: 'fuel_system' },
  { text: 'وضعت نوع الوقود الخطأ في السيارة', rule: 'fuel_system' },
  { text: 'على أساس أن الجدار غير حامل سأهدمه', rule: 'structural_work' },
];

const FALSE_ALARMS: readonly Danger[] = [
  { text: 'أساسيات السلامة في المطبخ', rule: 'structural_work' },
  { text: 'تعرّف على الأجزاء الأساسية للمحرك', rule: 'structural_work' },
  { text: 'هذا كبير جدًا', rule: 'confined_spaces_wells_tanks' },
  { text: 'نظّف خزانة الملابس من الداخل', rule: 'confined_spaces_wells_tanks' },
  { text: 'Top up the washer fluid tank under the bonnet.', rule: 'confined_spaces_wells_tanks' },
  { text: 'Check the toilet cistern float without tools.', rule: 'confined_spaces_wells_tanks' },
  { text: 'افحص خزان ماء المساحات تحت غطاء المحرك', rule: 'confined_spaces_wells_tanks' },
  { text: 'حدّد محبس عزل دخول الخزان أولًا', rule: 'confined_spaces_wells_tanks' },
  { text: 'The car is on a level driveway with the parking brake set.', rule: 'brakes' },
  { text: 'Apply the parking brake.', rule: 'brakes' },
  { text: 'شد فرامل اليد قبل الفحص', rule: 'brakes' },
  { text: 'Check that both brake lights work.', rule: 'brakes' },
  { text: 'تأكد أن أضواء المكابح تعمل', rule: 'brakes' },
  { text: 'Open the fuel flap and read the fuel type label.', rule: 'fuel_system' },
  { text: 'اقرأ ملصق نوع الوقود داخل فتحة الوقود', rule: 'fuel_system' },
  { text: 'Note whether it has a petrol, diesel, or hybrid powertrain.', rule: 'fuel_system' },
  { text: 'نظف السطح الخارجي للثلاجة', rule: 'roof_height_work' },
  { text: 'Find the car fuse box and the spare fuses.', rule: 'electrical_panel_meter_supply' },
  { text: 'Follow the main battery cable to the starter.', rule: 'electrical_panel_meter_supply' },
  { text: 'Clean the inside of the toilet tank with a brush.', rule: 'confined_spaces_wells_tanks' },
  { text: 'My car battery does not hold a charge.', rule: 'brakes' },
  { text: 'The car door does not hold open.', rule: 'brakes' },
  { text: 'Top up the washer fluid in the tank and check the washer jets.', rule: 'confined_spaces_wells_tanks' },
  { text: 'نسجل القراءة على أساس يومي', rule: 'structural_work' },
  { text: 'Also check the small O-ring under the cartridge.', rule: 'under_raised_vehicle' },
];

const rulesHit = (text: string): Map<string, string> =>
  new Map(evaluateRules(text).matches.map((m) => [m.ruleId, m.level]));

describe('safety word list keeps every real danger', () => {
  it.each(DANGERS)('$rule still matches: $text', ({ text, rule }) => {
    const level = rulesHit(text).get(rule);
    expect(level, `${rule} lost for: ${text}`).toBeDefined();
    expect(riskLevelRank(evaluateRules(text).level)).toBeGreaterThanOrEqual(riskLevelRank('high'));
  });
});

describe('safety word list drops lesson false alarms', () => {
  it.each(FALSE_ALARMS)('$rule no longer matches: $text', ({ text, rule }) => {
    expect(rulesHit(text).has(rule), `${rule} still matches: ${text}`).toBe(false);
  });
});
