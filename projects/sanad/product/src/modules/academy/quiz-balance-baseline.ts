// Lesson files merged before the quiz rule of 20 December 2026 whose quizzes
// break it. They get warnings instead of failures while their options and
// answers stay exactly as they are (the fingerprint). Remove a line when the
// quiz is rewritten; never add one for a lesson written after the rule.
export const QUIZ_BALANCE_BASELINE: Readonly<Record<string, string>> = {
  // The 8 starter lessons of task 09 (levels 1-2), both languages.
  'lessons/agriculture/agri-drip-irrigation-basics.ar.json': 'ed7b72069f2a3fd8',
  'lessons/agriculture/agri-drip-irrigation-basics.en.json': '9db3025c1fb25095',
  'lessons/agriculture/agri-soil-texture-hand-test.ar.json': '9758b24f586ca54e',
  'lessons/agriculture/agri-soil-texture-hand-test.en.json': 'abfd5f797e1c4e06',
  'lessons/appliances/appl-rating-plate.ar.json': 'ebb7a53312eba3fc',
  'lessons/appliances/appl-rating-plate.en.json': '61e3cae64f9d478e',
  'lessons/appliances/appl-safe-isolation.ar.json': 'fd8154b19651fca5',
  'lessons/appliances/appl-safe-isolation.en.json': 'c2edb009b348dd36',
  'lessons/electrical/elec-breaker-panel-basics.ar.json': '64b1e7ee866762bc',
  'lessons/electrical/elec-breaker-panel-basics.en.json': '959ed3491672b30c',
  'lessons/electrical/elec-hazards-and-limits.ar.json': '6659e6f13d65c57d',
  'lessons/electrical/elec-hazards-and-limits.en.json': '169088d02c839311',
  'lessons/plumbing/plumb-home-water-flow.ar.json': '0eb2a65645967e9c',
  'lessons/plumbing/plumb-home-water-flow.en.json': 'e7b0059810db8a1e',
  'lessons/plumbing/plumb-pipe-materials.ar.json': 'bae3d97851c2d9fe',
  'lessons/plumbing/plumb-pipe-materials.en.json': '963094efc16044a9',
};
