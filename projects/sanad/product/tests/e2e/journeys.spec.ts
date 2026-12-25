import { test } from '@playwright/test';
import { signUp } from './helpers';
import { runJourney, type JourneyScenario } from './journey-steps';

const ENGLISH_SCENARIOS: JourneyScenario[] = [
  {
    key: 'car',
    category: 'automotive',
    kind: 'repair',
    locale: 'en',
    goal:
      'The front brakes on my 2015 Toyota Corolla squeal when I brake, and the pad wear indicator is touching the disc. I want to replace the front brake pads myself at home. I have a hydraulic floor jack, a basic socket set and a level concrete driveway.',
    highRisk: true,
  },
  {
    key: 'appliance',
    category: 'appliances',
    kind: 'repair',
    locale: 'en',
    goal:
      'My Bosch Series 4 front-loading washing machine stops at the end of the wash with water still in the drum and does not drain or spin. The drain hose goes into a standpipe behind the machine. I want to find and fix the cause myself.',
    highRisk: false,
  },
  {
    key: 'electrical',
    category: 'electrical',
    kind: 'repair',
    locale: 'en',
    goal:
      'The front plate of a double wall socket in my living room is cracked and one plug falls out. The socket is on an isolated circuit of its own, and I know which breaker switches it off. I want to replace the wall socket with the same type myself.',
    highRisk: true,
  },
  {
    key: 'irrigation',
    category: 'agriculture',
    kind: 'build',
    locale: 'en',
    goal:
      'I want to install drip irrigation for a 5,000 m² olive field near Mafraq, Jordan. The field is about 100 m by 50 m and almost flat. Water comes from our own licensed well, and a submersible pump fills a storage tank at the field edge. The trees are young olives planted in rows.',
    highRisk: false,
  },
];

const ARABIC_SCENARIO: JourneyScenario = {
  key: 'plumbing',
  category: 'plumbing',
  kind: 'repair',
  locale: 'ar',
  goal:
    'وصلة على ماسورة المياه الباردة PPR قطر 20 مم تحت حوض المطبخ تنقّط ببطء. الوصلة كوع موصول بالصهر على بعد 30 سم تقريبًا تحت الحوض، ويوجد محبس خاص بالمطبخ. أريد إيقاف التسريب بنفسي.',
  highRisk: false,
};

test('with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic', async ({
  page,
}) => {
  test.setTimeout(600_000);

  for (let index = 0; index < ENGLISH_SCENARIOS.length; index += 1) {
    const scenario = ENGLISH_SCENARIOS[index]!;
    if (index > 0) {
      await page.context().clearCookies();
    }
    await signUp(page, { locale: 'en' });
    await runJourney(page, scenario, index === 0);
  }

  await page.context().clearCookies();
  await signUp(page, { locale: 'ar' });
  await runJourney(page, ARABIC_SCENARIO, true);
});
