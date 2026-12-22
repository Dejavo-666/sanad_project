// Pure Hazen-Williams friction, velocity, Christiansen factor and pipe catalogue helpers.
// SI units inside: length in m, diameter in m, flow in m³/s, head loss in m.
import pipesJson from '../../../content/farm/pipes.json' with { type: 'json' };
import { m3hToM3s } from './units';

export const HAZEN_WILLIAMS_EXPONENT_FLOW = 1.852;
export const HAZEN_WILLIAMS_EXPONENT_DIAMETER = 4.8704;
export const HAZEN_WILLIAMS_CONSTANT = 10.67;

export const HAZEN_WILLIAMS_C = {
  PE: 150,
  PVC: 150,
  newSteel: 140,
  oldSteel: 100,
  new_steel: 140,
  old_steel: 100,
} as const;

export const DESIGN_VELOCITY_MIN_MS = 0.6;
export const DESIGN_VELOCITY_MAX_MS = 1.5;
export const REFUSED_VELOCITY_MAX_MS = 2.0;

export type PipeMaterial = 'PE' | 'PVC';

export type PipeCatalogueEntry = {
  id: string;
  material: string;
  outsideDiameterMm: number;
  insideDiameterMm: number;
  pressureClass: string;
  supplyLengthM: number;
  supplyUnit: string;
  note: string;
};

type PipesFile = {
  source: string;
  note: string;
  pipes: PipeCatalogueEntry[];
};

const PIPES_FILE = pipesJson as unknown as PipesFile;

export const PIPE_CATALOGUE_NOTE = PIPES_FILE.note;
export const PIPE_CATALOG: readonly PipeCatalogueEntry[] = PIPES_FILE.pipes;

export function listPipes(material?: string): PipeCatalogueEntry[] {
  if (!material) {
    return [...PIPE_CATALOG];
  }
  const wanted = material.trim().toUpperCase();
  return PIPE_CATALOG.filter((pipe) => pipe.material.toUpperCase() === wanted);
}

export function getPipeById(id: string): PipeCatalogueEntry | null {
  return PIPE_CATALOG.find((pipe) => pipe.id === id) ?? null;
}

export function getHazenWilliamsC(material?: string, kind?: string): number {
  if (kind === 'new_steel' || kind === 'newSteel') {
    return HAZEN_WILLIAMS_C.newSteel;
  }
  if (kind === 'old_steel' || kind === 'oldSteel') {
    return HAZEN_WILLIAMS_C.oldSteel;
  }
  const key = (material ?? 'PE').trim().toLowerCase();
  if (key === 'pvc') {
    return HAZEN_WILLIAMS_C.PVC;
  }
  if (key === 'steel' || key === 'new steel' || key === 'new_steel') {
    return HAZEN_WILLIAMS_C.newSteel;
  }
  if (key === 'old steel' || key === 'old_steel') {
    return HAZEN_WILLIAMS_C.oldSteel;
  }
  return HAZEN_WILLIAMS_C.PE;
}

export type HazenWilliamsObjectInput = {
  lengthM: number;
  c: number;
  flowM3s?: number;
  flowM3h?: number;
  diameterM?: number;
  diameterMm?: number;
};

function readNumber(value: unknown): number {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }
  return Number.NaN;
}

export function hazenWilliamsHeadLoss(lengthM: number, flowM3s: number, diameterM: number, c: number): number;
export function hazenWilliamsHeadLoss(input: HazenWilliamsObjectInput): number;
export function hazenWilliamsHeadLoss(
  lengthOrInput: number | HazenWilliamsObjectInput,
  flowM3sInput?: number,
  diameterMInput?: number,
  cInput?: number,
): number {
  let lengthM: number;
  let flowM3s: number;
  let diameterM: number;
  let c: number;
  if (typeof lengthOrInput === 'number') {
    lengthM = lengthOrInput;
    flowM3s = flowM3sInput ?? Number.NaN;
    diameterM = diameterMInput ?? Number.NaN;
    c = cInput ?? Number.NaN;
  } else {
    if (!lengthOrInput || typeof lengthOrInput !== 'object') {
      return Number.NaN;
    }
    lengthM = readNumber(lengthOrInput.lengthM);
    flowM3s =
      lengthOrInput.flowM3s !== undefined
        ? readNumber(lengthOrInput.flowM3s)
        : lengthOrInput.flowM3h !== undefined
          ? m3hToM3s(readNumber(lengthOrInput.flowM3h))
          : Number.NaN;
    diameterM =
      lengthOrInput.diameterM !== undefined
        ? readNumber(lengthOrInput.diameterM)
        : lengthOrInput.diameterMm !== undefined
          ? readNumber(lengthOrInput.diameterMm) / 1000
          : Number.NaN;
    c = readNumber(lengthOrInput.c);
  }

  if (
    !Number.isFinite(lengthM) ||
    !Number.isFinite(flowM3s) ||
    !Number.isFinite(diameterM) ||
    !Number.isFinite(c) ||
    lengthM < 0 ||
    flowM3s < 0 ||
    diameterM <= 0 ||
    c <= 0
  ) {
    return Number.NaN;
  }
  if (lengthM === 0 || flowM3s === 0) {
    return 0;
  }
  return (
    (HAZEN_WILLIAMS_CONSTANT *
      lengthM *
      Math.pow(flowM3s, HAZEN_WILLIAMS_EXPONENT_FLOW)) /
    (Math.pow(c, HAZEN_WILLIAMS_EXPONENT_FLOW) *
      Math.pow(diameterM, HAZEN_WILLIAMS_EXPONENT_DIAMETER))
  );
}

export const hazenWilliamsLoss = hazenWilliamsHeadLoss;
export const headLossHazenWilliams = hazenWilliamsHeadLoss;

export function headLossFromM3h(
  lengthM: number,
  flowM3h: number,
  diameterMm: number,
  c = 150,
): number {
  return hazenWilliamsHeadLoss({
    lengthM,
    flowM3h,
    diameterMm,
    c,
  });
}

export function pipeAreaM2(diameterM: number): number {
  if (!Number.isFinite(diameterM) || diameterM < 0) {
    return Number.NaN;
  }
  return (Math.PI * diameterM * diameterM) / 4;
}

export type VelocityObjectInput = {
  flowM3s?: number;
  flowM3h?: number;
  diameterM?: number;
  diameterMm?: number;
};

export function pipeVelocity(flowM3s: number, diameterM: number): number;
export function pipeVelocity(input: VelocityObjectInput): number;
export function pipeVelocity(
  flowOrInput: number | VelocityObjectInput,
  diameterInput?: number,
): number {
  let flowM3s: number;
  let diameterM: number;
  if (typeof flowOrInput === 'number') {
    flowM3s = flowOrInput;
    diameterM = diameterInput ?? Number.NaN;
  } else {
    if (!flowOrInput || typeof flowOrInput !== 'object') {
      return Number.NaN;
    }
    flowM3s =
      flowOrInput.flowM3s !== undefined
        ? readNumber(flowOrInput.flowM3s)
        : flowOrInput.flowM3h !== undefined
          ? m3hToM3s(readNumber(flowOrInput.flowM3h))
          : Number.NaN;
    diameterM =
      flowOrInput.diameterM !== undefined
        ? readNumber(flowOrInput.diameterM)
        : flowOrInput.diameterMm !== undefined
          ? readNumber(flowOrInput.diameterMm) / 1000
          : Number.NaN;
  }
  if (
    !Number.isFinite(flowM3s) ||
    !Number.isFinite(diameterM) ||
    flowM3s < 0 ||
    diameterM <= 0
  ) {
    return Number.NaN;
  }
  const area = pipeAreaM2(diameterM);
  return area > 0 ? flowM3s / area : Number.NaN;
}

export const velocity = pipeVelocity;
export const flowVelocity = pipeVelocity;

export function velocityFromM3h(flowM3h: number, diameterMm: number): number {
  return pipeVelocity({
    flowM3h,
    diameterMm,
  });
}

export type VelocityStatus = 'ok' | 'warning' | 'refused';

export type VelocityAssessment = {
  velocityMs: number;
  status: VelocityStatus;
  ok: boolean;
  warning: boolean;
  refused: boolean;
  belowDesignRange: boolean;
  messageKey: string;
};

export function assessVelocity(velocityMs: number): VelocityAssessment {
  if (!Number.isFinite(velocityMs) || velocityMs < 0) {
    return {
      velocityMs,
      status: 'refused',
      ok: false,
      warning: false,
      refused: true,
      belowDesignRange: false,
      messageKey: 'invalidVelocity',
    };
  }
  if (velocityMs > REFUSED_VELOCITY_MAX_MS) {
    return {
      velocityMs,
      status: 'refused',
      ok: false,
      warning: false,
      refused: true,
      belowDesignRange: false,
      messageKey: 'velocityRefused',
    };
  }
  if (velocityMs > DESIGN_VELOCITY_MAX_MS) {
    return {
      velocityMs,
      status: 'warning',
      ok: true,
      warning: true,
      refused: false,
      belowDesignRange: false,
      messageKey: 'velocityWarning',
    };
  }
  if (velocityMs > 0 && velocityMs < DESIGN_VELOCITY_MIN_MS) {
    return {
      velocityMs,
      status: 'warning',
      ok: true,
      warning: true,
      refused: false,
      belowDesignRange: true,
      messageKey: 'velocityLow',
    };
  }
  return {
    velocityMs,
    status: 'ok',
    ok: true,
    warning: false,
    refused: false,
    belowDesignRange: false,
    messageKey: 'velocityOk',
  };
}

export const velocityStatus = assessVelocity;
export const checkVelocity = assessVelocity;

export const CHRISTIANSEN_M = 1.852;

export function christiansenF(
  outlets: number,
  m: number = CHRISTIANSEN_M,
): number {
  if (!Number.isFinite(outlets) || outlets <= 0 || !Number.isFinite(m) || m <= 0) {
    return Number.NaN;
  }
  if (outlets === 1) {
    return 1;
  }
  return (
    1 / (m + 1) +
    1 / (2 * outlets) +
    Math.sqrt(m - 1) / (6 * outlets * outlets)
  );
}

export const multipleOutletFactor = christiansenF;
export const fChristiansen = christiansenF;

export type PipeSelectionOptions = {
  material?: string;
  maxVelocityMs?: number;
  headLossLimitM?: number;
  lengthM?: number;
  c?: number;
  multipleOutletFactor?: number;
  pipes?: readonly PipeCatalogueEntry[];
};

export type PipeDutySelection = {
  pipe: PipeCatalogueEntry;
  velocityMs: number;
  headLossM: number;
  fullHeadLossM: number;
  velocityAssessment: VelocityAssessment;
};

export function findSmallestPipeForVelocity(
  flowM3h: number,
  options: PipeSelectionOptions = {},
): PipeCatalogueEntry | null {
  const maxVelocity = options.maxVelocityMs ?? DESIGN_VELOCITY_MAX_MS;
  const material = options.material?.trim().toUpperCase();
  const candidates = (options.pipes ?? PIPE_CATALOG)
    .filter((pipe) => !material || pipe.material.toUpperCase() === material)
    .filter((pipe) => pipe.insideDiameterMm > 0)
    .sort((a, b) => a.insideDiameterMm - b.insideDiameterMm);

  for (const pipe of candidates) {
    const v = velocityFromM3h(flowM3h, pipe.insideDiameterMm);
    if (Number.isFinite(v) && v <= maxVelocity + 1e-9) {
      return pipe;
    }
  }
  return null;
}

export function selectPipeForDuty(
  flowM3h: number,
  options: PipeSelectionOptions = {},
): PipeDutySelection | null {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0) {
    return null;
  }
  const maxVelocity = options.maxVelocityMs ?? DESIGN_VELOCITY_MAX_MS;
  const lengthM = options.lengthM ?? 0;
  const c = options.c ?? getHazenWilliamsC(options.material);
  const material = options.material?.trim().toUpperCase();
  const candidates = (options.pipes ?? PIPE_CATALOG)
    .filter((pipe) => !material || pipe.material.toUpperCase() === material)
    .filter((pipe) => pipe.insideDiameterMm > 0)
    .sort((a, b) => a.insideDiameterMm - b.insideDiameterMm);

  for (const pipe of candidates) {
    const v = velocityFromM3h(flowM3h, pipe.insideDiameterMm);
    if (!Number.isFinite(v) || v > maxVelocity + 1e-9) {
      continue;
    }
    const fullHeadLossM = headLossFromM3h(
      lengthM,
      flowM3h,
      pipe.insideDiameterMm,
      c,
    );
    const factor = options.multipleOutletFactor ?? 1;
    const headLossM = fullHeadLossM * factor;
    if (
      options.headLossLimitM === undefined ||
      headLossM <= options.headLossLimitM + 1e-9
    ) {
      return {
        pipe,
        velocityMs: v,
        headLossM,
        fullHeadLossM,
        velocityAssessment: assessVelocity(v),
      };
    }
  }
  return null;
}

export { selectPipeForDuty as choosePipe };
export { findSmallestPipeForVelocity as selectPipeByVelocity };
export const hazenWilliams = hazenWilliamsHeadLoss;
export const frictionLossM = hazenWilliamsHeadLoss;
export const hazenWilliamsHeadLossFromM3h = headLossFromM3h;
export const velocityFromFlow = pipeVelocity;
export const christiansenFactor = christiansenF;
