// Pure farm planner types and schemas usable in both browser and server;
// intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type { AllowedNumber } from '@/modules/claims/scan';

export const FARM_TRUST = 'calculated' as const;
export const FARM_DESIGN_SCHEMA_VERSION = 1;
export const FARM_PLAN_JOB_TYPE = 'farm.plan';
export const FARM_PLAN_RATE_LIMIT = 30;
export const FARM_PLAN_RATE_WINDOW_SECONDS = 60 * 60;
export const FARM_PLAN_PURPOSE = 'farm.plan';

export const PRELIMINARY_NOTICE_EN =
  'Preliminary design. Have it checked by an irrigation engineer before you buy or build';
export const PRELIMINARY_NOTICE_AR =
  'تصميم أولي. يجب أن يراجعه مهندس ري قبل الشراء أو التنفيذ.';

export const FARM_METHODS = ['drip', 'sprinkler', 'surface'] as const;
export type FarmMethod = (typeof FARM_METHODS)[number];

export const FARM_METHOD_EFFICIENCY: Readonly<Record<FarmMethod, number>> = {
  drip: 0.9,
  sprinkler: 0.75,
  surface: 0.6,
};

export const FARM_WATER_SOURCES = [
  'well',
  'deep_well',
  'mains',
  'pond',
  'canal',
  'tank',
  'rain',
  'other',
] as const;
export type FarmWaterSource = (typeof FARM_WATER_SOURCES)[number];

export const FARM_WATER_QUALITIES = [
  'good',
  'unknown',
  'salty',
  'other',
] as const;
export type FarmWaterQuality = (typeof FARM_WATER_QUALITIES)[number];

export const FARM_PROJECT_TYPES = [
  'greenhouse',
  'hydroponics',
  'poultry',
  'orchard',
  'crops',
  'livestock',
  'irrigation',
] as const;
export type FarmProjectType = (typeof FARM_PROJECT_TYPES)[number];

export const FARM_ETO_ASSUMPTIONS = {
  hot_dry: 7,
  mild: 5,
  cool: 4,
} as const;
export type FarmEtoAssumption = keyof typeof FARM_ETO_ASSUMPTIONS;

export type InputSource = 'measured' | 'assumed' | 'typical';

export type DesignPoint = { x: number; y: number };

export type FarmCornerInput = { xM?: number | string; yM?: number | string; x?: number | string; y?: number | string };

export type FarmLandInput = {
  shape?: string;
  lengthM?: number | string;
  widthM?: number | string;
  areaM2?: number | string;
  areaDunum?: number | string;
  areaHectare?: number | string;
  sidesM?: Array<number | string>;
  corners?: FarmCornerInput[];
  pointsM?: FarmCornerInput[];
  lengthUnit?: string;
  widthUnit?: string;
  areaUnit?: string;
  cutoutLengthM?: number | string;
  cutoutWidthM?: number | string;
};

export type FarmDesignInput = {
  land?: FarmLandInput;
  shape?: string;
  lengthM?: number | string;
  widthM?: number | string;
  areaM2?: number | string;
  areaDunum?: number | string;
  areaHectare?: number | string;
  sidesM?: Array<number | string>;
  corners?: FarmCornerInput[];
  pointsM?: FarmCornerInput[];
  landAreaUnit?: string;

  heightDifferenceM?: number | string;
  slopePercent?: number | string;
  northAngleDeg?: number | string;
  northDegrees?: number | string;

  waterSource?: string;
  availableFlowM3h?: number | string;
  flowM3h?: number | string;
  waterFlowM3h?: number | string;
  bucket?: { volumeL?: number | string; timeS?: number | string };
  bucketVolumeL?: number | string;
  bucketTimeS?: number | string;
  waterPressureKpa?: number | string;
  pressureKpa?: number | string;
  pressureBar?: number | string;
  pressurePsi?: number | string;
  waterDepthM?: number | string;
  suctionLiftM?: number | string;
  waterQuality?: string;
  salinityPpm?: number | string;
  continuousSupplyM3PerDay?: number | string;
  continuousSupplyM3h?: number | string;

  cropId?: string;
  crop?: string;
  cropName?: string;
  customCrop?: {
    name?: string;
    kcEarly?: number | string;
    kcMid?: number | string;
    kcLate?: number | string;
    spacingM?: number | string;
    rowSpacingM?: number | string;
    emittersPerPlant?: number | string;
  };
  kc?: number | string;
  kcStage?: string;
  spacingM?: number | string;
  plantSpacingM?: number | string;
  rowSpacingM?: number | string;
  plants?: number | string;

  soilTexture?: string;
  soil?: string;

  method?: string;
  hoursAvailablePerDay?: number | string;
  availableHoursPerDay?: number | string;
  etoMmPerDay?: number | string;
  eto?: number | string;
  etoAssumption?: string;

  emitterFlowLph?: number | string;
  emittersPerPlant?: number | string;
  pressureNeededKpa?: number | string;
  emitterPressureKpa?: number | string;
  emitterPressureBar?: number | string;
  efficiency?: number | string;
  filterLossM?: number | string;
  pumpEfficiency?: number | string;

  storageReserveDays?: number | string;
  reserveDays?: number | string;
  mainLengthM?: number | string;
  submainLengthM?: number | string;
  lateralLengthM?: number | string;

  energySource?: string;
  usesChemicals?: boolean | string;
  chemicalUse?: boolean | string;
  chemicals?: boolean | string;
  tankEntry?: boolean | string;
  deepWell?: boolean | string;
  gridConnection?: boolean | string;

  unknownFields?: string[];
  sources?: Record<string, InputSource>;
  locale?: string;
  [key: string]: unknown;
};

export type FarmCropEntry = {
  id: string;
  name: { en: string; ar: string };
  category: string;
  kcEarly: number;
  kcMid: number;
  kcLate: number;
  spacingM: number;
  rowSpacingM: number;
  defaultEmittersPerPlant: number;
  source: string;
};

export type FarmSoilEntry = {
  id: string;
  texture: { en: string; ar: string };
  infiltrationRateMmH: { min: number; max: number; typical: number };
  availableWaterMmPerM: { min: number; max: number; typical: number };
  handTest: string;
};

export type NormalizedFarmLand = {
  shape: 'rectangle' | 'l_shape' | 'custom';
  shapeRough: string;
  lengthM: number;
  widthM: number;
  areaM2: number;
  areaDunum: number;
  areaHectare: number;
  boundaryM: DesignPoint[];
  sidesM: number[] | null;
  cornersM: DesignPoint[] | null;
};

export type NormalizedFarmInput = {
  land: NormalizedFarmLand;
  heightDifferenceM: number;
  northAngleDeg: number | null;
  waterSource: FarmWaterSource;
  availableFlowM3h: number;
  waterPressureKpa: number | null;
  waterDepthM: number | null;
  suctionLiftM: number;
  waterQuality: FarmWaterQuality;
  salinityPpm: number | null;
  continuousSupplyM3PerDay: number;
  cropId: string;
  cropName: { en: string; ar: string };
  kcStage: 'early' | 'mid' | 'late';
  kc: number;
  spacingM: number;
  rowSpacingM: number;
  plants: number;
  emittersPerPlant: number;
  emitterFlowLph: number;
  pressureNeededKpa: number;
  method: FarmMethod;
  recommendedMethod: FarmMethod;
  efficiency: number;
  soilTexture: string;
  soilInfiltrationMmH: number;
  soilAvailableWaterMmPerM: number;
  hoursAvailablePerDay: number;
  etoMmPerDay: number;
  etoAssumption: FarmEtoAssumption | 'typed' | 'assumed';
  storageReserveDays: number;
  filterLossM: number;
  pumpEfficiency: number;
  mainLengthM: number;
  submainLengthM: number | null;
  lateralLengthM: number | null;
  usesChemicals: boolean;
  tankEntry: boolean;
  deepWell: boolean;
  gridConnection: boolean;
  energySource: string;
  sources: Record<string, InputSource>;
  unknownFields: string[];
  raw: Record<string, unknown>;
};

export type DesignProblem = {
  code: string;
  field: string;
  message: string;
  messageKey: string;
  params: Record<string, string | number>;
  blockingValue?: number;
  limit?: number;
  unit?: string;
  suggestions: string[];
  suggestionKeys: string[];
};

export type DesignWarning = {
  code: string;
  field?: string;
  message: string;
  messageKey: string;
  params: Record<string, string | number>;
};

export type DesignAssumption = {
  key: string;
  labelKey: string;
  value: number | string;
  unit: string;
  source: InputSource;
  noteKey?: string;
};

export type DesignFormula = {
  key: string;
  labelKey: string;
  value: number;
  unit: string;
  inputs: Record<string, number | string>;
};

export type PipeSelection = {
  role: 'main' | 'submain' | 'lateral';
  pipeId: string;
  material: string;
  outsideDiameterMm: number;
  insideDiameterMm: number;
  pressureClass: string;
  supplyLengthM: number;
  supplyUnit: string;
  flowM3h: number;
  flowM3s: number;
  lengthM: number;
  velocityMs: number;
  velocityStatus: 'ok' | 'warning' | 'refused';
  headLossM: number;
  fullHeadLossM: number;
  multipleOutletFactor: number;
  lossLimitM: number | null;
  withinLimits: boolean;
  hazenWilliamsC: number;
  note: string;
};

export type FilterSelection = {
  type: 'disc' | 'screen' | 'sand';
  typeKey: string;
  ratingKey: string;
  micron: number | null;
  mesh: string | null;
  secondary: string | null;
  reasonKey: string;
  noteKey: string;
  sourceDependent: boolean;
};

export type PumpSelectionView = {
  flowM3h: number;
  totalHeadM: number;
  breakdown: {
    heightDifferenceM: number;
    suctionLiftM: number;
    mainFrictionM: number;
    submainFrictionM: number;
    pipeFrictionCombinedM: number;
    fittingsFactor: number;
    fittingsLossM: number;
    filterLossM: number;
    emitterPressureHeadM: number;
  };
  hydraulicKw: number;
  shaftPowerKw: number;
  efficiency: number;
  motorKw: number | null;
  motorSafetyFactor: number;
  suctionLiftM: number;
  suctionLiftHigh: boolean;
};

export type LayoutPoint = { x: number; y: number };

export type LayoutPipeSegment = {
  id: string;
  role: 'main' | 'submain' | 'lateral';
  material: string;
  outsideDiameterMm: number;
  insideDiameterMm: number;
  pressureClass: string;
  points: LayoutPoint[];
  lengthM: number;
  zoneIndex?: number;
  lateralIndex?: number;
  grouped?: boolean;
  groupedCount?: number;
};

export type LayoutZone = {
  index: number;
  polygon: LayoutPoint[];
  areaM2: number;
  lateralCount: number;
  emitterCount: number;
  plantCount: number;
  flowM3h: number;
  hoursPerDay: number;
  colorIndex: number;
};

export type LayoutSymbolKind =
  | 'source'
  | 'pump'
  | 'filter'
  | 'main_valve'
  | 'zone_valve'
  | 'gauge'
  | 'air_valve';

export type LayoutSymbol = {
  id: string;
  kind: LayoutSymbolKind;
  point: LayoutPoint;
  zoneIndex?: number;
  labelKey: string;
};

export type LayoutQuantities = {
  pipes: Array<{
    material: string;
    outsideDiameterMm: number;
    insideDiameterMm: number;
    pressureClass: string;
    supplyLengthM: number;
    supplyUnit: string;
    lengthM: number;
  }>;
  pipeLengths: { mainM: number; submainM: number; lateralM: number; totalM: number };
  zones: number;
  laterals: number;
  lateralGroups: number;
  groupedLaterals: boolean;
  plants: number;
  emitters: number;
  valves: number;
  mainValves: number;
  zoneValves: number;
  gauges: number;
  airValves: number;
  tees: number;
  elbows: number;
  reducers: number;
  endCaps: number;
  filters: number;
  pumps: number;
  sources: number;
};

export type FarmLayout = {
  viewBox: { width: number; height: number };
  map: {
    originX: number;
    originY: number;
    pxPerM: number;
    widthM: number;
    heightM: number;
  };
  boundary: LayoutPoint[];
  boundaryM: DesignPoint[];
  pipes: LayoutPipeSegment[];
  zones: LayoutZone[];
  symbols: LayoutSymbol[];
  slope: {
    from: LayoutPoint;
    to: LayoutPoint;
    heightDifferenceM: number;
    direction: 'up' | 'down' | 'level';
  };
  north: { angleDeg: number; lineFrom: LayoutPoint; lineTo: LayoutPoint } | null;
  scaleBar: {
    start: LayoutPoint;
    end: LayoutPoint;
    lengthM: number;
    pxPerM: number;
  };
  quantities: LayoutQuantities;
  table: {
    areaM2: number;
    areaDunum: number;
    zones: number;
    plants: number;
    emitters: number;
    pipeLengthM: number;
  };
};

export type BomItem = {
  key: string;
  category:
    | 'pipe'
    | 'fitting'
    | 'valve'
    | 'filter'
    | 'gauge'
    | 'air_valve'
    | 'pump'
    | 'emitter'
    | 'other';
  nameKey: string;
  nameParams?: Record<string, string | number>;
  specKey?: string;
  specParams?: Record<string, string | number>;
  quantity: number;
  unit: string;
  unitKey?: string;
  drawingQuantity: number;
  diameterMm?: number;
  material?: string;
  pressureClass?: string;
  baseLengthM?: number;
  withExtraLengthM?: number;
  purchaseLengthM?: number;
  packageLengthM?: number;
  packageUnit?: string;
  packages?: number;
  extraPercent?: number;
};

export type FarmBom = {
  items: BomItem[];
  lines: BomItem[];
  quantities: LayoutQuantities;
  pipeExtraPercent: number;
};

export type FarmSafetySummary = {
  flags: string[];
  extraRiskText: string;
  requiresProfessional: boolean;
};

export type FarmDesignSummary = {
  areaM2: number;
  areaDunum: number;
  cropId: string;
  method: FarmMethod;
  etcMm: number;
  grossMm: number;
  dailyVolumeM3: number;
  plantCount: number;
  emitterCount: number;
  totalEmitterFlowM3h: number;
  zoneCount: number;
  flowPerZoneM3h: number;
  hoursPerZone: number;
  hoursTotal: number;
  hoursAvailablePerDay: number;
  storageVolumeM3: number;
  mainPipeId: string;
  submainPipeId: string;
  lateralPipeId: string;
  pumpMotorKw: number | null;
  filterType: FilterSelection['type'];
};

export type FarmDesignSuccess = {
  ok: true;
  feasible: true;
  trust: typeof FARM_TRUST;
  preliminary: true;
  requiresEngineerReview: true;
  schemaVersion: typeof FARM_DESIGN_SCHEMA_VERSION;
  notice: { key: string; en: string; ar: string };
  inputs: NormalizedFarmInput;
  assumptions: DesignAssumption[];
  formulas: DesignFormula[];
  warnings: DesignWarning[];
  land: NormalizedFarmLand;
  crop: {
    cropId: string;
    name: { en: string; ar: string };
    kcStage: 'early' | 'mid' | 'late';
    kc: number;
    etcMm: number;
    grossMm: number;
    spacingM: number;
    rowSpacingM: number;
    plants: number;
    plantsPerRow: number;
    rowCount: number;
    source: string;
  };
  soil: {
    textureId: string;
    infiltrationMmH: number;
    availableWaterMmPerM: number;
  };
  water: {
    source: FarmWaterSource;
    quality: FarmWaterQuality;
    availableFlowM3h: number;
    dailyVolumeM3: number;
    storage: {
      reserveDays: number;
      continuousSupplyM3PerDay: number;
      storageVolumeM3: number;
    };
  };
  emitters: {
    emitterFlowLph: number;
    emittersPerPlant: number;
    flowPerPlantLph: number;
    emitterCount: number;
    totalFlowM3h: number;
    zoneCount: number;
    flowPerZoneM3h: number;
    hoursPerZone: number;
    hoursTotalAllZones: number;
    hoursAvailablePerDay: number;
    fitsAvailableHours: boolean;
  };
  pipes: {
    main: PipeSelection;
    submain: PipeSelection;
    lateral: PipeSelection;
  };
  filter: FilterSelection;
  pump: PumpSelectionView;
  layout: FarmLayout;
  bom: FarmBom;
  safety: FarmSafetySummary;
  summary: FarmDesignSummary;
};

export type FarmDesignFailure = {
  ok: false;
  feasible: false;
  trust: typeof FARM_TRUST;
  preliminary: true;
  requiresEngineerReview: true;
  schemaVersion: typeof FARM_DESIGN_SCHEMA_VERSION;
  notice: { key: string; en: string; ar: string };
  inputs: Partial<NormalizedFarmInput> & { raw?: Record<string, unknown> };
  errors: DesignProblem[];
  problems: DesignProblem[];
  warnings: DesignWarning[];
  assumptions: DesignAssumption[];
  formulas: DesignFormula[];
};

export type FarmDesignResult = FarmDesignSuccess | FarmDesignFailure;

export type FarmDesignView = {
  id: string;
  projectId: string;
  version: number;
  inputs: Record<string, unknown>;
  result: FarmDesignResult;
  createdAt: string;
  updatedAt: string;
};

export type FarmListResult =
  | {
      ok: true;
      design: FarmDesignView;
      result: FarmDesignResult;
      allowedNumbers: AllowedNumber[];
    }
  | {
      ok: false;
      design: null;
      result: null;
      allowedNumbers: AllowedNumber[];
    };

export type FarmCostItemInput = {
  id?: string;
  name?: string;
  nameKey?: string;
  category?: string;
  quantity?: number | string;
  unit?: string;
  unitCost?: number | string;
  unitPrice?: number | string;
};

export type FarmYieldInput = {
  name?: string;
  nameKey?: string;
  quantity?: number | string;
  unit?: string;
  unitPrice?: number | string;
  pricePerUnit?: number | string;
};

export type FarmCostSheetInput = {
  currency?: string;
  items?: FarmCostItemInput[];
  yields?: FarmYieldInput[];
  yieldQuantity?: number | string;
  yieldUnitPrice?: number | string;
  otherCosts?: number | string;
};

export type FarmCostSheetItem = {
  index: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitCost: number;
  total: number;
  sharePercent: number;
};

export type FarmYieldLine = {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  revenue: number;
};

export type FarmCostSheetResult = {
  ok: boolean;
  currency: string;
  items: FarmCostSheetItem[];
  yields: FarmYieldLine[];
  totalCost: number;
  totalYieldQuantity: number;
  totalRevenue: number;
  costPerUnit: number | null;
  costPerUnitByYield: Array<{ name: string; unit: string; costPerUnit: number | null }>;
  breakEvenQuantity: number | null;
  breakEvenQuantityByYield: Array<{ name: string; unit: string; breakEvenQuantity: number | null }>;
  breakEvenPricePerUnit: number | null;
  profit: number;
  errors: string[];
};

// Farm.plan (other farm project types) schema and result contract.
export type FarmPlanQuestion = {
  key: string;
  question: string;
  why: string;
  howToFind: string;
  unit: string | null;
};

export const farmPlanSchema = z.object({
  summary: z.string().default(''),
  questions: z
    .array(
      z.object({
        key: z.string().default(''),
        question: z.string().default(''),
        why: z.string().default(''),
        howToFind: z.string().default(''),
        unit: z.string().nullable().optional(),
      }),
    )
    .default([]),
  numbersToLookUp: z
    .array(
      z.object({
        name: z.string().default(''),
        unit: z.string().nullable().optional(),
        howToFind: z.string().default(''),
      }),
    )
    .default([]),
  safetyNotes: z.array(z.string()).default([]),
});

export type FarmPlanResult = {
  farmType: FarmProjectType;
  summary: string;
  questions: FarmPlanQuestion[];
  numbersToLookUp: Array<{ name: string; unit: string | null; howToFind: string }>;
  safetyNotes: string[];
};

export const farmPlanRequestSchema = z.object({
  farmType: z.enum(FARM_PROJECT_TYPES).optional(),
  goal: z.string().trim().max(20_000).optional(),
  locale: z.enum(['en', 'ar']).optional(),
});

export type FarmPlanRequestBody = z.infer<typeof farmPlanRequestSchema>;

export const farmPlanJobPayloadSchema = z.object({
  projectId: z.string().trim().min(1).max(200),
  farmType: z.enum(FARM_PROJECT_TYPES).optional(),
  goal: z.string().trim().max(20_000).optional(),
  locale: z.enum(['en', 'ar']).optional(),
});

export type FarmPlanJobPayload = z.infer<typeof farmPlanJobPayloadSchema>;

export const farmDesignPutBodySchema = z.union([
  z.object({ inputs: z.record(z.string(), z.unknown()) }).passthrough(),
  z.record(z.string(), z.unknown()),
]);

export const farmCalculateBodySchema = z.record(z.string(), z.unknown());
