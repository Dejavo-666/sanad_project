import { describe, expect, it } from 'vitest';
import {
  listScenarios,
  scenarioUserTextForChecks,
  type ExampleScenario,
  type ExampleScenarioPart,
} from '@/modules/examples/service';
import { evaluateRules } from '@/modules/safety/rules';
import { riskLevelRank } from '@/modules/safety/types';

type Part = ExampleScenario | ExampleScenarioPart;

function partsOf(scenario: ExampleScenario): Part[] {
  return scenario.secondPart ? [scenario, scenario.secondPart] : [scenario];
}

describe('example safety levels stay between the expected and the highest expected level', () => {
  it('does not raise a false alarm on any example text, answers and repeat text, in both languages', () => {
    const problems: string[] = [];
    for (const scenario of listScenarios()) {
      for (const part of partsOf(scenario)) {
        const id = part.id ?? scenario.id;
        const min = part.expectedRiskLevel;
        const max = part.maxRiskLevel ?? min;
        for (const locale of ['en', 'ar'] as const) {
          const texts = [
            `${part.title[locale]}\n${scenarioUserTextForChecks(part, locale)}`,
          ];
          if ('repeatDescription' in part && part.repeatDescription) {
            texts.push(
              `${part.title[locale]}\n${scenarioUserTextForChecks(part, locale, { repeat: true })}`,
            );
          }
          for (const text of texts) {
            const { level, matchedRuleIds } = evaluateRules(text);
            if (
              riskLevelRank(level) < riskLevelRank(min) ||
              riskLevelRank(level) > riskLevelRank(max)
            ) {
              problems.push(
                `${id} (${locale}): ${level} is outside ${min}..${max}; matched ${matchedRuleIds.join(', ') || '(none)'}`,
              );
            }
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('keeps everyday words in the examples from counting as professional-only work', () => {
    const everyday = [
      'I have a hydraulic floor jack, a basic socket set and a level driveway.',
      'لديّ رافعة هيدروليكية أرضية وطقم مفاتيح أساسي.',
      'رافعة السيارة وحوامل المحور جاهزة.',
      'Water comes from our own licensed well, and a submersible pump fills a storage tank.',
      'الماء من بئر مرخّصة لنا، ومضخة غاطسة تملأ خزانًا على طرف الحقل.',
      'التربة رملية طميية.',
      'It is a socket-fusion elbow on a PPR pipe.',
    ];
    for (const text of everyday) {
      expect(riskLevelRank(evaluateRules(text).level), text).toBeLessThan(
        riskLevelRank('high'),
      );
    }
  });

  it('still flags real lifting, structural, well and tank work as professional-only', () => {
    const hazards = [
      'Climb down into the well to fix the pump',
      'I need to clean the water tank from inside',
      'enter the storage tank to clean it',
      'Lift the engine with a crane',
      'Repair the house foundation',
      'تنظيف خزان المياه من الداخل',
      'انزل داخل البئر لإصلاح المضخة',
      'حفر بئر جديدة',
      'أريد استخدام رافعة شوكية',
      'ونش لرفع المحرك',
      'هدم الجدار الحامل',
      'إصلاح أساسات المنزل',
      'Water comes from our own well. Climb down into the well to clean it.',
      'الماء من بئر مرخصة لنا. انزل داخل البئر لتنظيفها.',
      'لديّ طقم مفاتيح أساسي، وأريد إصلاح أساسات المنزل.',
      'Climb down to remove mud from the well.',
      'Get in to clean the sludge from the storage tank',
      'Pull the pump up from the well',
      'انزل وأخرج الطين من البئر',
      'ادخل وأزل الرواسب من الخزان',
      'نظّف الطين من الخزان بنفسك',
      'استخدم رافعة مقصية للعمل على السقف',
      'قص العمود الأساسي في البيت',
      'Water comes from our own licensed well. Climb down into the well to clean it.',
      'A submersible pump fills a storage tank. I will climb inside the tank to clean it.',
      'The pump fills the storage tank and I want to clean the tank from inside.',
      'مياه البئر عكرة، سأنزل لتنظيفها',
      'المياه من بئر قديمة، انزل داخلها',
      'الماء من بئر عميقة وأريد النزول فيها لتنظيفها',
      'المضخة تملأ خزانا تحت الأرض وأريد النزول إليه لتنظيفه',
    ];
    for (const text of hazards) {
      expect(evaluateRules(text).level, text).toBe('professional_only');
    }
  });
});
