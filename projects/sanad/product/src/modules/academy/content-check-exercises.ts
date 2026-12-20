import { textHasProfessionalOnlyHandsOn } from '@/modules/guides/checks';
import { evaluateRules, riskLevelRank } from '@/modules/safety/rules';
import type { LessonContent } from './types';
import type {
  AcademyContentIssue,
  LessonLocation,
  LessonPair,
} from './content-check-types';
import { error, warning } from './content-check-utils';

// Lessons written before task 21 predate the full safety-rule exercise check.
// The check still reports them, but as warnings until the owner decides the
// rules for those existing lessons. Any new lesson gets an error.
const LEGACY_EXERCISE_SAFETY_SLUGS = new Set([
  'agri-drip-irrigation-basics', 'agri-soil-texture-hand-test',
  'appl-rating-plate', 'appl-safe-isolation',
  'auto-air-cabin-filters', 'auto-basic-hand-tools-fasteners',
  'auto-battery-care', 'auto-belts-hoses-visual-check',
  'auto-brake-wear-inspection', 'auto-bulb-lens-replacement',
  'auto-chassis-ground-connections', 'auto-cooling-system-health',
  'auto-dashboard-warning-lights', 'auto-fluid-level-checks',
  'auto-four-stroke-engine-basics', 'auto-fuel-air-exhaust-path',
  'auto-fuses-relays-basics', 'auto-high-risk-systems-awareness',
  'auto-leaks-sounds-smells', 'auto-lights-and-wipers',
  'auto-main-car-parts', 'auto-oil-service-principles',
  'auto-service-schedules-logs', 'auto-steering-fluid-and-feel',
  'auto-suspension-visual-check', 'auto-transmission-clutch-health',
  'auto-transmission-drivetrain-basics', 'auto-tyre-inspection',
  'auto-tyre-rotation-spare-care', 'auto-tyre-sidewall-and-pressure',
  'auto-vehicle-id-and-manuals', 'auto-wheel-change-safety',
  'auto-wiper-washer-servicing', 'auto-workshop-safety',
  'elec-breaker-panel-basics', 'elec-hazards-and-limits',
  'plumb-aerator-cleaning', 'plumb-angle-valves',
  'plumb-basic-hand-tools', 'plumb-bathtub-floor-traps',
  'plumb-booster-pump-checks', 'plumb-clearing-sink-trap',
  'plumb-faucet-types-anatomy', 'plumb-filter-pump-overview',
  'plumb-finding-hidden-leaks', 'plumb-fittings-threads-basics',
  'plumb-flexible-hoses', 'plumb-gas-flue-ventilation',
  'plumb-gas-heater-isolation', 'plumb-gas-vs-electric-care',
  'plumb-home-water-flow', 'plumb-kitchen-drain-seals',
  'plumb-mixer-cartridges', 'plumb-pipe-insulation-sealing',
  'plumb-pipe-materials', 'plumb-plunger-drain-clearing',
  'plumb-roof-tank-float', 'plumb-sediment-carbon-cartridges',
  'plumb-showerhead-hose-care', 'plumb-storage-tanks-basics',
  'plumb-toilet-anatomy-care', 'plumb-toilet-cistern-repair',
  'plumb-toilet-seat-seal-care', 'plumb-water-heater-types',
]);

function exerciseText(content: LessonContent): string {
  return [
    content.exercise.title,
    ...content.exercise.steps,
    content.exercise.doneWhen,
  ].join('\n');
}

function exerciseHasHandsOn(content: LessonContent): boolean {
  const fields = [
    content.exercise.title,
    ...content.exercise.steps,
    content.exercise.doneWhen,
  ];
  return fields.some((field) => textHasProfessionalOnlyHandsOn(field));
}

export function checkExerciseSafety(
  pair: LessonPair,
  location: LessonLocation,
  issues: AcademyContentIssue[],
): void {
  const en = pair.en;
  const ar = pair.ar;
  if (!en && !ar) return;
  const enText = en ? exerciseText(en) : '';
  const arText = ar ? exerciseText(ar) : '';
  const enRisk = evaluateRules(enText);
  const arRisk = evaluateRules(arText);
  const level =
    riskLevelRank(enRisk.level) >= riskLevelRank(arRisk.level)
      ? enRisk.level
      : arRisk.level;
  if (riskLevelRank(level) < riskLevelRank('high')) return;
  const handsOn = (en ? exerciseHasHandsOn(en) : false) || (ar ? exerciseHasHandsOn(ar) : false);
  if (!handsOn) return;
  const severity: 'error' | 'warning' = LEGACY_EXERCISE_SAFETY_SLUGS.has(location.outline.slug)
    ? 'warning'
    : 'error';
  const extra = { field: location.field, slug: location.outline.slug, level: location.level };
  const files = [pair.files?.en, pair.files?.ar].filter((file): file is string => Boolean(file));
  const targets = files.length > 0 ? files : [location.sourceFile];
  for (const target of targets) {
    if (severity === 'warning') {
      warning(issues, target, `Exercise at risk level "${level}" must only watch or explain; it contains a hands-on step.`, extra);
    } else {
      error(issues, target, `Exercise at risk level "${level}" must only watch or explain; it contains a hands-on step.`, extra);
    }
  }
}
