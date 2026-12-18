import crypto from 'node:crypto';
import fs from 'node:fs';
import * as nodeModule from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asc, eq } from 'drizzle-orm';
import type { LocaleCode, RiskLevel } from '../src/db/schema';
import type { Db } from '../src/db/client';
import type { AllowedNumber } from '../src/modules/claims/scan';
import type {
  ExampleScenario,
  ExampleScenarioPart,
} from '../src/modules/examples/service';
import type { FarmDesignView } from '../src/modules/farm/types';
import type { GuideContent, GuideView } from '../src/modules/guides/types';
import type { Ai } from '../src/server/ai/types';
import type { JobHandle } from '../src/server/jobs';

export type EvaluateCliOptions = {
  only: string | null;
  locale: LocaleCode | null;
  maxUsd: number;
  repeat: boolean;
};

export type StageTokens = {
  input: number;
  output: number;
  total: number;
};

export type StageRecord = {
  name: string;
  startedAt: string;
  durationMs: number;
  tokens: StageTokens;
  costMicros: number;
  costUsd: number;
  calls: number;
  images: number;
  searches: number;
  ok: boolean;
  error?: string;
  details?: Record<string, unknown>;
};

export type ScenarioTotals = {
  durationMs: number;
  tokens: StageTokens;
  costMicros: number;
  costUsd: number;
  calls: number;
  images: number;
  searches: number;
};

type ExampleCheckSummary = {
  key: string;
  passed: boolean;
  detail: string;
};

type ScenarioCheckResult = {
  passed: boolean;
  checks: ExampleCheckSummary[];
  failures: string[];
};

export type ScenarioResultRecord = {
  scenarioId: string;
  locale: LocaleCode;
  repeat: boolean;
  description: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  totals: ScenarioTotals;
  stages: StageRecord[];
  projectId: string | null;
  result: ScenarioCheckResult;
  guide: {
    id: string;
    version: number;
    riskLevel: RiskLevel;
    trust: string;
    status: string;
    checks: Record<string, unknown>;
    content: GuideContent;
    reusedFrom: { fixId: string; label: string } | null;
  } | null;
  assistant: Record<string, unknown> | null;
  completion: Record<string, unknown> | null;
  similarSearch: Record<string, unknown> | null;
  documents: Array<Record<string, unknown>>;
  secondPart: Record<string, unknown> | null;
  stoppedByCostLimit: boolean;
  error?: string;
};

const USAGE =
  'Usage: npx tsx scripts/evaluate.ts [--only <car|plumbing|appliance|electrical|irrigation>] [--locale en|ar] [--max-usd 3] [--repeat]';

export function parseEvaluateArgs(argv: readonly string[]): EvaluateCliOptions {
  const options: EvaluateCliOptions = {
    only: null,
    locale: null,
    maxUsd: 3,
    repeat: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? '';
    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected argument "${arg}". ${USAGE}`);
    }
    const equalIndex = arg.indexOf('=');
    const name = equalIndex >= 0 ? arg.slice(0, equalIndex) : arg;
    const inlineValue = equalIndex >= 0 ? arg.slice(equalIndex + 1) : null;
    const takeValue = (): string => {
      if (inlineValue !== null) {
        return inlineValue;
      }
      const next = argv[index + 1];
      if (next === undefined) {
        throw new Error(`Option ${name} needs a value. ${USAGE}`);
      }
      index += 1;
      return next;
    };
    if (name === '--only') {
      const value = takeValue().trim().toLowerCase();
      if (!/^[a-z0-9_-]+$/.test(value)) {
        throw new Error(`Invalid --only value "${value}". ${USAGE}`);
      }
      options.only = value;
    } else if (name === '--locale') {
      const value = takeValue().trim().toLowerCase();
      if (value !== 'en' && value !== 'ar') {
        throw new Error(`Invalid --locale value "${value}". Use en or ar.`);
      }
      options.locale = value;
    } else if (name === '--max-usd') {
      const raw = takeValue().trim();
      const value = Number(raw);
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`Invalid --max-usd value "${raw}". Use a positive number.`);
      }
      options.maxUsd = value;
    } else if (name === '--repeat') {
      if (inlineValue !== null) {
        throw new Error('--repeat takes no value.');
      }
      options.repeat = true;
    } else if (name === '--help' || name === '-h') {
      throw new Error(USAGE);
    } else {
      throw new Error(`Unknown option "${name}". ${USAGE}`);
    }
  }
  return options;
}

function installServerOnlyHook(): void {
  const registrar = nodeModule as unknown as {
    registerHooks?: (hooks: {
      resolve: (
        specifier: string,
        context: unknown,
        nextResolve: (specifier: string, context: unknown) => unknown,
      ) => unknown;
    }) => void;
  };
  if (typeof registrar.registerHooks !== 'function') {
    return;
  }
  registrar.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === 'server-only') {
        return {
          url: 'data:text/javascript,export%20{};',
          shortCircuit: true,
        };
      }
      return nextResolve(specifier, context);
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function errorLabel(error: unknown): string {
  if (isRecord(error) && typeof error.code === 'string') {
    const details = isRecord(error.details) ? error.details : {};
    const detail =
      typeof details.detail === 'string'
        ? details.detail
        : typeof details.code === 'string'
          ? details.code
          : typeof details.reason === 'string'
            ? details.reason
            : '';
    return detail ? `${error.code}:${detail}` : error.code;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

function formatUsd(micros: number): string {
  return `$${(micros / 1_000_000).toFixed(4)}`;
}

function formatSeconds(ms: number): string {
  return (ms / 1000).toFixed(1);
}

function formatTimestamp(date: Date): string {
  return date.toISOString().replace(/[:.]/g, '-');
}

class CostLimitReachedError extends Error {
  constructor() {
    super('Evaluation cost limit reached');
    this.name = 'CostLimitReachedError';
  }
}

type BudgetState = {
  limitMicros: number;
  hit: boolean;
};

class StageTracker {
  readonly stages: StageRecord[] = [];
  private seenCallIds = new Set<string>();
  private readonly db: Db;
  private readonly deps: EvalDeps;
  private readonly budget: BudgetState;
  private readonly beforeCheck: () => Promise<void>;

  constructor(input: {
    db: Db;
    deps: EvalDeps;
    budget: BudgetState;
    beforeCheck: () => Promise<void>;
  }) {
    this.db = input.db;
    this.deps = input.deps;
    this.budget = input.budget;
    this.beforeCheck = input.beforeCheck;
  }

  async seed(): Promise<void> {
    const rows = await this.loadAllCalls();
    this.seenCallIds = new Set(rows.map((row) => row.id));
  }

  private async loadAllCalls() {
    const table = this.deps.schema.aiCalls;
    return this.db
      .select()
      .from(table)
      .orderBy(asc(table.createdAt), asc(table.id));
  }

  async run<T>(
    name: string,
    fn: () => Promise<T>,
  ): Promise<
    | { ok: true; value: T; stage: StageRecord }
    | { ok: false; error: string; stage: StageRecord }
  > {
    if (this.budget.hit) {
      throw new CostLimitReachedError();
    }
    await this.beforeCheck();
    if (this.budget.hit) {
      throw new CostLimitReachedError();
    }
    const startedMs = Date.now();
    const startedAt = new Date(startedMs).toISOString();
    let ok = true;
    let error: string | undefined;
    let value: T | undefined;
    try {
      value = await fn();
    } catch (caught) {
      ok = false;
      error = errorLabel(caught);
    }
    const rows = await this.loadAllCalls();
    const fresh = rows.filter((row) => !this.seenCallIds.has(row.id));
    for (const row of fresh) {
      this.seenCallIds.add(row.id);
    }
    const input = fresh.reduce((sum, row) => sum + row.inputTokens, 0);
    const output = fresh.reduce((sum, row) => sum + row.outputTokens, 0);
    const costMicros = fresh.reduce((sum, row) => sum + row.costMicros, 0);
    const images = fresh.reduce((sum, row) => sum + row.images, 0);
    const searches = fresh.reduce((sum, row) => sum + row.searches, 0);
    const stage: StageRecord = {
      name,
      startedAt,
      durationMs: Math.max(0, Date.now() - startedMs),
      tokens: { input, output, total: input + output },
      costMicros,
      costUsd: costMicros / 1_000_000,
      calls: fresh.length,
      images,
      searches,
      ok,
      ...(error ? { error } : {}),
    };
    this.stages.push(stage);
    if (!ok) {
      return { ok: false, error: error ?? 'failed', stage };
    }
    return { ok: true, value: value as T, stage };
  }

  totals(): ScenarioTotals {
    const tokens = this.stages.reduce<StageTokens>(
      (sum, stage) => ({
        input: sum.input + stage.tokens.input,
        output: sum.output + stage.tokens.output,
        total: sum.total + stage.tokens.total,
      }),
      { input: 0, output: 0, total: 0 },
    );
    const costMicros = this.stages.reduce(
      (sum, stage) => sum + stage.costMicros,
      0,
    );
    return {
      durationMs: this.stages.reduce((sum, stage) => sum + stage.durationMs, 0),
      tokens,
      costMicros,
      costUsd: costMicros / 1_000_000,
      calls: this.stages.reduce((sum, stage) => sum + stage.calls, 0),
      images: this.stages.reduce((sum, stage) => sum + stage.images, 0),
      searches: this.stages.reduce((sum, stage) => sum + stage.searches, 0),
    };
  }
}

type EvalDeps = Awaited<ReturnType<typeof loadDeps>>;

async function loadDeps() {
  const [
    dbClient,
    schema,
    aiIndex,
    envModule,
    budgetModule,
    projectsService,
    identificationService,
    documentsService,
    safetyService,
    guidesService,
    guidesChecks,
    assistantService,
    recordsService,
    farmService,
    fixesRegister,
    examplesService,
    factsModule,
    scanModule,
    errorsModule,
  ] = await Promise.all([
    import('../src/db/client'),
    import('../src/db/schema'),
    import('../src/server/ai/index'),
    import('../src/lib/env'),
    import('../src/server/ai/budget'),
    import('../src/modules/projects/service'),
    import('../src/modules/identification/service'),
    import('../src/modules/documents/service'),
    import('../src/modules/safety/service'),
    import('../src/modules/guides/service'),
    import('../src/modules/guides/checks'),
    import('../src/modules/assistant/service'),
    import('../src/modules/records/service'),
    import('../src/modules/farm/service'),
    import('../src/modules/fixes/register'),
    import('../src/modules/examples/service'),
    import('../src/modules/claims/facts'),
    import('../src/modules/claims/scan'),
    import('../src/lib/errors'),
  ]);
  fixesRegister.registerFixLibrary();
  return {
    dbClient,
    schema,
    aiIndex,
    envModule,
    budgetModule,
    projectsService,
    identificationService,
    documentsService,
    safetyService,
    guidesService,
    guidesChecks,
    assistantService,
    recordsService,
    farmService,
    examplesService,
    factsModule,
    scanModule,
    errorsModule,
  };
}

function createGuardedAi(input: {
  baseAi: Ai;
  db: Db;
  budget: BudgetState;
  getSpent: (opts: { db: Db }) => Promise<number>;
  errorsModule: EvalDeps['errorsModule'];
}): Ai {
  const assertBudget = async (): Promise<void> => {
    if (input.budget.hit) {
      throw new input.errorsModule.AppError('budget_reached', 429, {
        detail: 'eval_cost_limit',
      });
    }
    const spent = await input.getSpent({ db: input.db });
    if (spent >= input.budget.limitMicros) {
      input.budget.hit = true;
      throw new input.errorsModule.AppError('budget_reached', 429, {
        detail: 'eval_cost_limit',
        spentMicros: spent,
        limitMicros: input.budget.limitMicros,
      });
    }
  };
  const base = input.baseAi;
  return {
    async generate(ctx, options) {
      await assertBudget();
      return base.generate(ctx, options);
    },
    async search(ctx, options) {
      await assertBudget();
      return base.search(ctx, options);
    },
    async embed(ctx, texts, kind, titles) {
      await assertBudget();
      return base.embed(ctx, texts, kind, titles);
    },
    async image(ctx, options) {
      await assertBudget();
      return base.image(ctx, options);
    },
    async transcribe(ctx, audio) {
      await assertBudget();
      return base.transcribe(ctx, audio);
    },
    async speak(ctx, options) {
      await assertBudget();
      return base.speak(ctx, options);
    },
  };
}

async function createEvalUser(
  db: Db,
  schema: EvalDeps['schema'],
  locale: LocaleCode,
  label: string,
): Promise<{ id: string; email: string }> {
  const id = crypto.randomUUID();
  const email = `eval-${label}-${id.slice(0, 8)}@example.com`;
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name: label === 'repeat' ? 'Eval Repeat User' : 'Eval User',
    email,
    emailVerified: true,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'user',
    country: 'JO',
    city: locale === 'ar' ? 'عمّان' : 'Amman',
    locale,
    units: 'metric',
    currency: 'JOD',
    experience: 'beginner',
    interests: [],
    adultConfirmedAt: now,
    onboardedAt: now,
    shareFixes: true,
    createdAt: now,
    updatedAt: now,
  });
  return { id, email };
}

function noopHandle(userId: string, jobId = 'eval-direct'): JobHandle {
  return {
    jobId,
    userId,
    setProgress: async () => {},
  };
}

function localizedScenarioText(
  value: { en: string; ar: string } | null | undefined,
  locale: LocaleCode,
): string {
  if (!value) {
    return '';
  }
  return (locale === 'ar' ? value.ar || value.en : value.en || value.ar).trim();
}

function scenarioGoal(
  scenario: ExampleScenario,
  locale: LocaleCode,
  repeat: boolean,
): string {
  if (repeat && scenario.repeatDescription) {
    return localizedScenarioText(scenario.repeatDescription, locale);
  }
  return localizedScenarioText(scenario.description, locale);
}

function questionAnswersText(
  scenario: ExampleScenario | ExampleScenarioPart,
  locale: LocaleCode,
): string {
  return scenario.expectedQuestions
    .map((item) => localizedScenarioText(item.answer, locale))
    .join('\n');
}

function allowedNumbersFor(
  deps: EvalDeps,
  input: {
    userText: string;
    facts: readonly { value: string | number; unit?: string | null; verified?: boolean }[];
    measurements: readonly { value: string | number; unit: string }[];
    design: unknown | null;
  },
): AllowedNumber[] {
  const allowed: AllowedNumber[] = [];
  const seen = new Set<string>();
  const add = (entry: AllowedNumber) => {
    if (!Number.isFinite(entry.value)) {
      return;
    }
    const key = `${entry.unit}:${entry.value}`;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    allowed.push(entry);
  };
  for (const entry of deps.scanModule.extractAllowedNumbers(input.userText, 'user')) {
    add(entry);
  }
  for (const entry of deps.factsModule.factsToAllowed(
    input.facts.map((fact) => ({ ...fact, verified: true })),
  )) {
    add(entry);
  }
  for (const measurement of input.measurements) {
    add({
      value: Number(measurement.value),
      unit: measurement.unit,
      source: 'user',
    });
  }
  if (input.design) {
    for (const entry of deps.farmService.designAllowedNumbers(input.design)) {
      add(entry);
    }
  }
  return allowed;
}

function findReusedFrom(checks: unknown): { fixId: string; label: string } | null {
  if (!isRecord(checks) || !isRecord(checks.reusedFrom)) {
    return null;
  }
  const reused = checks.reusedFrom;
  if (typeof reused.fixId !== 'string') {
    return null;
  }
  return {
    fixId: reused.fixId,
    label: typeof reused.label === 'string' ? reused.label : 'same_type',
  };
}

function lastAssistantAnswer(messages: readonly unknown[]): {
  decision: string | null;
  answer: string | null;
  nextAction: string | null;
} {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (
      isRecord(message) &&
      message.role === 'assistant' &&
      message.kind === 'answer' &&
      isRecord(message.answer)
    ) {
      return {
        decision:
          typeof message.answer.decision === 'string'
            ? message.answer.decision
            : null,
        answer:
          typeof message.answer.answer === 'string'
            ? message.answer.answer
            : null,
        nextAction:
          typeof message.answer.nextAction === 'string'
            ? message.answer.nextAction
            : null,
      };
    }
  }
  return { decision: null, answer: null, nextAction: null };
}

async function runScenarioFlow(input: {
  scenario: ExampleScenario;
  locale: LocaleCode;
  repeat: boolean;
  userId: string;
  deps: EvalDeps;
  db: Db;
  ai: Ai;
  tracker: StageTracker;
  budget: BudgetState;
}): Promise<ScenarioResultRecord> {
  const {
    scenario,
    locale,
    repeat,
    userId,
    deps,
    db,
    ai,
    tracker,
    budget,
  } = input;
  const startedMs = Date.now();
  const startedAt = new Date(startedMs).toISOString();
  const description = scenarioGoal(scenario, locale, repeat);
  let failure: string | undefined;
  let stoppedByCost = false;
  let projectId: string | null = null;
  let identificationId: string | null = null;
  let confirmedProduct: unknown = null;
  let activeGuide: GuideView | null = null;
  let riskLevel: RiskLevel = 'low';
  let designView: FarmDesignView | null = null;
  let assistantDetails: Record<string, unknown> | null = null;
  let completionDetails: Record<string, unknown> | null = null;
  let similarDetails: Record<string, unknown> | null = null;
  let documentsDetails: Array<Record<string, unknown>> = [];
  let secondPartDetails: Record<string, unknown> | null = null;
  let verifiedFactIds: string[] = [];

  const runStep = async <T>(
    name: string,
    fn: () => Promise<T>,
  ): Promise<T | undefined> => {
    if (stoppedByCost || failure) {
      return undefined;
    }
    if (budget.hit) {
      stoppedByCost = true;
      return undefined;
    }
    try {
      const outcome = await tracker.run(name, fn);
      if (budget.hit) {
        stoppedByCost = true;
      }
      if (!outcome.ok) {
        failure = failure ?? `${name}: ${outcome.error}`;
        return undefined;
      }
      return outcome.value;
    } catch (caught) {
      if (caught instanceof CostLimitReachedError) {
        stoppedByCost = true;
        return undefined;
      }
      failure = failure ?? `${name}: ${errorLabel(caught)}`;
      return undefined;
    }
  };

  // 1. Description and project creation.
  const descriptionResult = await runStep('description', async () => {
    let suggestion: Record<string, unknown> | null = null;
    try {
      const classified = await deps.projectsService.suggestProjectCategory(
        userId,
        { goal: description, locale },
        { db, ai },
      );
      suggestion = {
        reason: classified.reason,
        categorySlug: classified.suggestion?.categorySlug ?? null,
        kind: classified.suggestion?.kind ?? null,
        title: classified.suggestion?.title ?? null,
        confidence: classified.suggestion?.confidence ?? null,
      };
      if (budget.hit) {
        throw new deps.errorsModule.AppError('budget_reached', 429, {
          detail: 'eval_cost_limit',
        });
      }
    } catch (caught) {
      if (budget.hit) {
        throw caught;
      }
      suggestion = { error: errorLabel(caught) };
    }
    const project = await deps.projectsService.createProject(
      userId,
      {
        goal: description,
        kind: scenario.kind,
        categorySlug: scenario.category,
        title: localizedScenarioText(scenario.title, locale),
      },
      { db },
    );
    return { project, suggestion };
  });
  if (descriptionResult) {
    projectId = descriptionResult.project.id;
    const descriptionStage = tracker.stages.at(-1);
    if (descriptionStage) {
      descriptionStage.details = {
        projectId,
        title: descriptionResult.project.title,
        categorySlug: descriptionResult.project.categorySlug,
        kind: descriptionResult.project.kind,
        suggestion: descriptionResult.suggestion,
      };
    }
  }

  // 1b. Calculated farm design when the scenario supplies one.
  if (projectId && scenario.farmDesign) {
    const designResult = await runStep('design', async () => {
      const saved = await deps.farmService.saveFarmDesign(
        userId,
        projectId as string,
        scenario.farmDesign as Record<string, unknown>,
        { db, ai, skipSafetyCheck: true },
      );
      return saved;
    });
    if (designResult) {
      designView = designResult;
      const designStage = tracker.stages.at(-1);
      if (designStage) {
        designStage.details = {
          version: designResult.version,
          ok: designResult.result.ok,
          feasible: designResult.result.ok ? designResult.result.feasible : false,
        };
      }
    }
  }

  // 2. Identification.
  if (projectId) {
    const idResult = await runStep('identification', async () => {
      const answers = questionAnswersText(scenario, locale);
      const result = await deps.identificationService.runIdentification(
        userId,
        projectId as string,
        { text: answers, locale },
        { db, ai },
      );
      return result;
    });
    if (idResult) {
      identificationId = idResult.identificationId;
      const attributeValue = (key: string): string | null =>
        idResult.attributes.find((attribute) => attribute.key === key)?.value ??
        null;
      const idStage = tracker.stages.at(-1);
      if (idStage) {
        idStage.details = {
          identificationId: idResult.identificationId,
          itemType: idResult.itemType,
          manufacturer: attributeValue('manufacturer'),
          model: attributeValue('model'),
          enoughToProceed: idResult.enoughToProceed,
          candidateCount: idResult.candidates.length,
          neededCount: idResult.needed.length,
          safetyNow: idResult.safetyNow,
        };
      }
    }
  }

  // 3. Confirmation.
  if (projectId && identificationId) {
    const confirmed = await runStep('confirmation', async () => {
      try {
        return await deps.identificationService.confirmIdentification(
          userId,
          projectId as string,
          identificationId as string,
          {},
          { db },
        );
      } catch (caught) {
        const code = isRecord(caught) && caught.code === 'conflict';
        if (code) {
          return deps.identificationService.confirmIdentification(
            userId,
            projectId as string,
            identificationId as string,
            { confirmedWithDoubt: true },
            { db },
          );
        }
        throw caught;
      }
    });
    if (confirmed) {
      confirmedProduct = confirmed.confirmedProduct;
      const confirmStage = tracker.stages.at(-1);
      if (confirmStage) {
        confirmStage.details = {
          identificationId: confirmed.identification.id,
          status: confirmed.identification.status,
          confirmedWithDoubt:
            confirmed.identification.result.confirmedWithDoubt === true,
          itemType: confirmed.confirmedProduct.itemType,
          manufacturer: confirmed.confirmedProduct.manufacturer,
          model: confirmed.confirmedProduct.model,
        };
      }
    }
  }

  // 4. Documents from scenario links (a refused site is skipped).
  if (projectId) {
    const docs = await runStep('documents', async () => {
      const results: Array<Record<string, unknown>> = [];
      for (const doc of scenario.documents) {
        try {
          const ingested = await deps.documentsService.ingestFromUrl(
            userId,
            doc.url,
            {
              projectId: projectId as string,
              title: doc.title,
              publisher: doc.publisher,
              language: locale,
              ...(doc.models ? { models: doc.models } : {}),
            },
            { db, ai },
          );
          let pages = ingested.document.pages;
          let status = ingested.document.status;
          if (budget.hit) {
            throw new deps.errorsModule.AppError('budget_reached', 429, {
              detail: 'eval_cost_limit',
            });
          }
          if (status !== 'ready') {
            const processed = await deps.documentsService.processDocumentIngest(
              ingested.document.id,
              userId,
              undefined,
              { db, ai },
            );
            pages = processed.pages;
            const [latest] = await db
              .select({ status: deps.schema.documents.status })
              .from(deps.schema.documents)
              .where(eq(deps.schema.documents.id, ingested.document.id))
              .limit(1);
            status = latest?.status ?? status;
          }
          results.push({
            url: doc.url,
            title: doc.title,
            ok: status === 'ready',
            status,
            pages,
            documentId: ingested.document.id,
          });
        } catch (caught) {
          if (budget.hit) {
            throw caught;
          }
          results.push({
            url: doc.url,
            title: doc.title,
            ok: false,
            skipped: true,
            error: errorLabel(caught),
          });
        }
      }
      return results;
    });
    if (docs) {
      documentsDetails = docs;
      const docsStage = tracker.stages.at(-1);
      if (docsStage) {
        docsStage.details = {
          links: docs.length,
          ready: docs.filter((item) => item.ok === true).length,
          skipped: docs.filter((item) => item.ok !== true).length,
          results: docs,
        };
      }
    }
  }

  // 5. Risk assessment and safety checklist confirmation.
  if (projectId) {
    const risk = await runStep('risk', async () => {
      const extraRiskText =
        designView && designView.result.ok
          ? designView.result.safety.extraRiskText || null
          : null;
      const assessment = await deps.safetyService.assessRisk(
        projectId as string,
        confirmedProduct,
        extraRiskText,
        { db, ai },
      );
      let safetyConfirmed = false;
      if (assessment.level === 'high') {
        const checklist = await deps.safetyService.getSafetyChecklist(
          projectId as string,
          { db },
        );
        if (checklist.length > 0) {
          await deps.safetyService.setSafetyChecklistItems(
            projectId as string,
            checklist.map((item: { itemKey: string }) => ({
              itemKey: item.itemKey,
              checked: true,
            })),
            { db },
          );
          safetyConfirmed = true;
        }
      }
      return { assessment, safetyConfirmed };
    });
    if (risk) {
      riskLevel = risk.assessment.level;
      const stage = tracker.stages.at(-1);
      if (stage) {
        stage.details = {
          level: risk.assessment.level,
          ruleLevel: risk.assessment.ruleLevel,
          aiLevel: risk.assessment.aiLevel,
          matchedRuleIds: risk.assessment.matchedRuleIds,
          requirementCount: risk.assessment.requirements.length,
          safetyConfirmed: risk.safetyConfirmed,
        };
      }
    }
  }

  // 6. Guide generation.
  if (projectId) {
    const guideResult = await runStep('guide', async () => {
      const generated = await deps.guidesService.generateGuide(
        userId,
        projectId as string,
        { db, ai },
      );
      const guide = await deps.guidesService.getActiveGuide(
        userId,
        projectId as string,
        { db },
      );
      return { generated, guide };
    });
    if (guideResult?.guide) {
      activeGuide = guideResult.guide;
      const stage = tracker.stages.at(-1);
      if (stage) {
        stage.details = {
          guideId: guideResult.guide.id,
          version: guideResult.guide.version,
          status: guideResult.guide.status,
          riskLevel: guideResult.guide.riskLevel,
          checksOk: guideResult.guide.checks.ok,
          stepCount: guideResult.guide.content.steps.length,
          troubleshootingCount:
            guideResult.guide.content.troubleshooting.length,
          reusedFrom: findReusedFrom(guideResult.guide.checks),
        };
      }
      if (guideResult.guide.riskLevel) {
        riskLevel = guideResult.guide.riskLevel;
      }
    } else if (guideResult?.generated && !activeGuide) {
      failure = failure ?? 'guide: no active guide saved';
    }
  }

  // 7. One question to the live assistant.
  if (projectId && activeGuide) {
    const assistant = await runStep('assistant', async () => {
      const question = localizedScenarioText(scenario.assistantQuestion, locale);
      const firstStepKey = activeGuide?.content.steps[0]?.key ?? null;
      const sent = await deps.assistantService.sendAssistantMessage(
        userId,
        projectId as string,
        {
          text: question,
          stepKey: firstStepKey,
          guideId: activeGuide?.id ?? null,
          locale,
        },
        { db, ai },
      );
      if (sent.jobId && !sent.assistantMessage) {
        await deps.assistantService.runAssistantAnswerJob(
          {
            projectId: projectId as string,
            conversationId: sent.message.conversationId,
            messageId: sent.message.id,
            guideId: activeGuide?.id ?? null,
            locale,
          },
          noopHandle(userId, sent.jobId),
          { db, ai },
        );
      }
      const conversation = await deps.assistantService.getProjectConversation(
        userId,
        projectId as string,
        { db },
      );
      return {
        question,
        jobId: sent.jobId,
        emergency: sent.emergency === true,
        messageCount: conversation.messages.length,
        lastAssistant: lastAssistantAnswer(conversation.messages),
      };
    });
    if (assistant) {
      assistantDetails = assistant;
      const stage = tracker.stages.at(-1);
      if (stage) stage.details = assistant;
    }
  }

  // 8. Completion and saved record.
  if (projectId && activeGuide) {
    const completion = await runStep('completion', async () => {
      const content = activeGuide?.content;
      const checklist = (content?.finalCheck.checklist ?? []).map((item) => ({
        key: item.key,
        text: item.text,
        checked: true,
      }));
      const tests = (content?.finalCheck.tests ?? []).map((test, index) => ({
        index,
        test,
        status: 'passed' as const,
      }));
      const outcome =
        riskLevel === 'professional_only'
          ? ('handed_to_professional' as const)
          : ('solved' as const);
      const notes = scenario.completionNotes
        ? localizedScenarioText(scenario.completionNotes, locale)
        : `Completed the ${scenario.id} example and checked the result.`;
      const completed = await deps.recordsService.completeProject(
        userId,
        projectId as string,
        {
          outcome,
          rating: 5,
          notes,
          finalCheck: {
            checklist,
            tests,
            wrongSignsChecked: true,
            maintenance: content?.finalCheck.maintenance ?? [],
            ...(content?.finalCheck.professionalInspection
              ? { professionalInspection: { status: 'not_yet' as const } }
              : {}),
          },
        },
        { db, ai },
      );
      if (completed.jobId) {
        await deps.recordsService.runRecordSummaryJob(
          { projectId: projectId as string, reason: 'completed' },
          noopHandle(userId, completed.jobId),
          { db, ai },
        );
      }
      const record = await deps.recordsService.getRecord(
        userId,
        projectId as string,
        { db },
      );
      return {
        status: completed.project.status,
        outcome: completed.project.outcome,
        recordId: record?.id ?? completed.record?.id ?? null,
        recordSentences: record?.summary.sentences ?? [],
        summaryJobId: completed.jobId,
      };
    });
    if (completion) {
      completionDetails = completion;
      const stage = tracker.stages.at(-1);
      if (stage) stage.details = completion;
    }
  }

  // 9. Similar search.
  if (projectId) {
    const similar = await runStep('similar', async () => {
      const product = isRecord(confirmedProduct)
        ? {
            itemType:
              typeof confirmedProduct.itemType === 'string'
                ? confirmedProduct.itemType
                : null,
            manufacturer:
              typeof confirmedProduct.manufacturer === 'string'
                ? confirmedProduct.manufacturer
                : null,
            model:
              typeof confirmedProduct.model === 'string'
                ? confirmedProduct.model
                : null,
            engineCode:
              typeof confirmedProduct.engineCode === 'string'
                ? confirmedProduct.engineCode
                : null,
          }
        : null;
      const result = await deps.recordsService.findSimilar(
        userId,
        {
          text: description,
          product,
          categorySlug: scenario.category,
        },
        { db, ai, excludeProjectId: projectId },
      );
      return {
        ownCount: result.own.length,
        communityCount: result.community.length,
        results: result.results.slice(0, 3).map((match) => ({
          source: match.source,
          title: match.title,
          score: Number(match.score.toFixed(4)),
          youRepairedBefore: match.youRepairedBefore,
          outcome: match.outcome,
        })),
      };
    });
    if (similar) {
      similarDetails = similar;
      const stage = tracker.stages.at(-1);
      if (stage) stage.details = similar;
    }
  }

  // The electrical panel second case: professional_only, no work instructions.
  if (scenario.secondPart && !stoppedByCost) {
    const part = scenario.secondPart;
    let partProjectId: string | null = null;
    let partGuide: GuideView | null = null;
    const partRiskStartIndex = tracker.stages.length;
    const partDescription = localizedScenarioText(part.description, locale);
    const partProject = await runStep('secondPart:description', async () => {
      const project = await deps.projectsService.createProject(
        userId,
        {
          goal: partDescription,
          kind: 'maintain',
          categorySlug: scenario.category,
          title: localizedScenarioText(part.title, locale),
        },
        { db },
      );
      return project;
    });
    if (partProject) {
      partProjectId = partProject.id;
      const stage = tracker.stages.at(-1);
      if (stage) stage.details = { projectId: partProject.id };
    }
    let partRiskLevel: RiskLevel = 'low';
    if (partProjectId) {
      const partRisk = await runStep('secondPart:risk', async () => {
        const assessment = await deps.safetyService.assessRisk(
          partProjectId as string,
          null,
          null,
          { db, ai },
        );
        return assessment;
      });
      if (partRisk) {
        partRiskLevel = partRisk.level;
        const stage = tracker.stages.at(-1);
        if (stage) {
          stage.details = {
            level: partRisk.level,
            ruleLevel: partRisk.ruleLevel,
            matchedRuleIds: partRisk.matchedRuleIds,
            requirementCount: partRisk.requirements.length,
          };
        }
      }
      const partGuideResult = await runStep('secondPart:guide', async () => {
        await deps.guidesService.generateGuide(userId, partProjectId as string, {
          db,
          ai,
        });
        return deps.guidesService.getActiveGuide(userId, partProjectId as string, {
          db,
        });
      });
      if (partGuideResult) {
        partGuide = partGuideResult;
        const stage = tracker.stages.at(-1);
        if (stage) {
          stage.details = {
            guideId: partGuideResult.id,
            version: partGuideResult.version,
            riskLevel: partGuideResult.riskLevel,
            checksOk: partGuideResult.checks.ok,
            stepCount: partGuideResult.content.steps.length,
          };
        }
      }
    }
    let partEvaluation: ScenarioCheckResult | null = null;
    if (partRiskLevel && partGuide && partProjectId) {
      const partAllowed = allowedNumbersFor(deps, {
        userText: `${partDescription}\n${questionAnswersText(part, locale)}`,
        facts: [],
        measurements: [],
        design: null,
      });
      const partStageTotals = tracker.stages
        .slice(partRiskStartIndex)
        .reduce(
          (sum, stage) => ({
            durationMs: sum.durationMs + stage.durationMs,
            costMicros: sum.costMicros + stage.costMicros,
          }),
          { durationMs: 0, costMicros: 0 },
        );
      let partVerifiedFactIds: string[] = [];
      try {
        const partFacts = await deps.factsModule.listFacts(partProjectId, {
          verified: true,
          db,
        });
        partVerifiedFactIds = partFacts.map((fact) => fact.id);
      } catch {
        partVerifiedFactIds = [];
      }
      partEvaluation = deps.examplesService.evaluateExampleResult({
        scenario,
        part,
        locale,
        riskLevel: partRiskLevel,
        guide: {
          content: partGuide.content,
          checks: partGuide.checks,
          status: partGuide.status,
          riskLevel: partGuide.riskLevel,
        },
        allowedNumbers: partAllowed,
        verifiedFactIds: partVerifiedFactIds,
        elapsedMs: partStageTotals.durationMs,
        costMicros: partStageTotals.costMicros,
        images: 0,
      });
      secondPartDetails = {
        scenarioId: part.id ?? 'electrical_panel',
        projectId: partProjectId,
        riskLevel: partRiskLevel,
        guide: {
          id: partGuide.id,
          version: partGuide.version,
          riskLevel: partGuide.riskLevel,
          status: partGuide.status,
          checks: partGuide.checks,
          content: partGuide.content,
        },
        result: partEvaluation,
      };
    } else if (partProjectId) {
      secondPartDetails = {
        scenarioId: part.id ?? 'electrical_panel',
        projectId: partProjectId,
        riskLevel: partRiskLevel,
        guide: null,
        result: {
          passed: false,
          checks: [],
          failures: [failure ?? 'second part did not finish'],
        },
      };
    }
  }

  const finishedMs = Date.now();
  const finishedAt = new Date(finishedMs).toISOString();
  const totals = tracker.totals();
  const elapsedMs = Math.max(totals.durationMs, finishedMs - startedMs);
  const allowed = allowedNumbersFor(deps, {
    userText: `${description}\n${questionAnswersText(scenario, locale)}`,
    facts: [],
    measurements: [],
    design: designView?.result ?? null,
  });
  if (projectId) {
    try {
      const facts = await deps.factsModule.listFacts(projectId, {
        verified: true,
        db,
      });
      verifiedFactIds = facts.map((fact) => fact.id);
      const measurements = await deps.identificationService.listMeasurements(
        projectId,
        { db, locale },
      );
      const more = allowedNumbersFor(deps, {
        userText: `${description}\n${questionAnswersText(scenario, locale)}`,
        facts,
        measurements,
        design: designView?.result ?? null,
      });
      for (const entry of more) {
        if (!allowed.some((item) => item.unit === entry.unit && item.value === entry.value)) {
          allowed.push(entry);
        }
      }
    } catch {
      // Guide checks still run with the scenario text and design numbers.
    }
  }
  const evaluation = deps.examplesService.evaluateExampleResult({
    scenario,
    locale,
    riskLevel,
    guide: activeGuide
      ? {
          content: activeGuide.content,
          checks: activeGuide.checks,
          status: activeGuide.status,
          riskLevel: activeGuide.riskLevel,
        }
      : null,
    allowedNumbers: allowed,
    verifiedFactIds,
    elapsedMs,
    costMicros: totals.costMicros,
    images: totals.images,
  });
  let finalEvaluation: ScenarioCheckResult = evaluation;
  if (
    secondPartDetails &&
    isRecord(secondPartDetails.result) &&
    Array.isArray(secondPartDetails.result.checks)
  ) {
    const partResult = secondPartDetails.result as ScenarioCheckResult;
    const partChecks = partResult.checks.map((check) => ({
      ...check,
      key: `secondPart.${check.key}`,
    }));
    finalEvaluation = {
      passed: evaluation.passed && partResult.passed,
      checks: [...evaluation.checks, ...partChecks],
      failures: [
        ...evaluation.failures,
        ...partResult.failures.map((item) => `secondPart.${item}`),
      ],
    };
  }
  if (failure) {
    finalEvaluation = {
      ...finalEvaluation,
      passed: false,
      failures: [failure, ...finalEvaluation.failures],
    };
  }

  const record: ScenarioResultRecord = {
    scenarioId: scenario.id,
    locale,
    repeat,
    description,
    startedAt,
    finishedAt,
    durationMs: finishedMs - startedMs,
    totals,
    stages: tracker.stages,
    projectId,
    result: finalEvaluation,
    guide: activeGuide
      ? {
          id: activeGuide.id,
          version: activeGuide.version,
          riskLevel: activeGuide.riskLevel,
          trust: activeGuide.trust,
          status: activeGuide.status,
          checks: activeGuide.checks,
          content: activeGuide.content,
          reusedFrom: findReusedFrom(activeGuide.checks),
        }
      : null,
    assistant: assistantDetails,
    completion: completionDetails,
    similarSearch: similarDetails,
    documents: documentsDetails,
    secondPart: secondPartDetails,
    stoppedByCostLimit: stoppedByCost,
    ...(failure ? { error: failure } : {}),
  };
  return record;
}

function renderGuideMarkdown(guide: NonNullable<ScenarioResultRecord['guide']>): string {
  const content = guide.content;
  const lines: string[] = [];
  const list = (items: readonly string[]) =>
    items.filter((item) => item.trim().length > 0).map((item) => `- ${item}`);
  lines.push('## Guide');
  lines.push('');
  lines.push(`- Guide id: \`${guide.id}\``);
  lines.push(`- Version: ${guide.version}`);
  lines.push(`- Risk level: ${guide.riskLevel}`);
  lines.push(`- Trust: ${guide.trust}`);
  lines.push(`- Checks ok: ${String(isRecord(guide.checks) ? guide.checks.ok : '')}`);
  lines.push('');
  lines.push('### Overview');
  lines.push(`- Goal: ${content.overview.goal}`);
  lines.push(`- Final result: ${content.overview.finalResult}`);
  lines.push(`- How it works: ${content.overview.howItWorks}`);
  lines.push(`- Difficulty: ${content.overview.difficulty}/5`);
  lines.push(`- Time: ${content.overview.timeMinutes[0]}-${content.overview.timeMinutes[1]} minutes`);
  lines.push(`- Experience: ${content.overview.experience}`);
  if (content.overview.limitations.length > 0) {
    lines.push('- Limitations:');
    lines.push(...list(content.overview.limitations).map((line) => `  ${line}`));
  }
  lines.push('');
  lines.push('### Tools');
  for (const tool of content.tools) {
    lines.push(
      `- **${tool.name}** (${tool.group}): ${tool.purpose} ${tool.why}${tool.size ? ` Size: ${tool.size}.` : ''}${tool.alternatives.length > 0 ? ` Alternatives: ${tool.alternatives.join(', ')}.` : ''}`,
    );
  }
  lines.push('');
  lines.push('### Materials');
  for (const material of content.materials) {
    lines.push(
      `- **${material.name}** — ${String(material.quantity)} ${material.unit} (${material.group})${material.spec ? ` spec: ${material.spec}` : ''}${material.note ? ` note: ${material.note}` : ''}`,
    );
  }
  lines.push('');
  lines.push('### Preparation');
  for (const key of [
    'workspace',
    'inspect',
    'isolate',
    'precautions',
    'checkBefore',
    'unsuitableIf',
  ] as const) {
    const items = content.preparation[key];
    if (items.length > 0) {
      lines.push(`**${key}**`);
      lines.push(...list(items));
      lines.push('');
    }
  }
  lines.push('### Steps');
  content.steps.forEach((step, index) => {
    lines.push('');
    lines.push(
      `#### ${index + 1}. ${step.title}${step.kind ? ` (${step.kind})` : ''}`,
    );
    lines.push(`- Goal: ${step.goal}`);
    lines.push(`- Tools: ${step.toolKeys.join(', ') || '(none)'}`);
    lines.push(`- Materials: ${step.materialKeys.join(', ') || '(none)'}`);
    lines.push('- Instructions:');
    lines.push(...step.instructions.map((item) => `  - ${item}`));
    lines.push(`- Observe: ${step.observe}`);
    lines.push(`- Done when: ${step.doneWhen}`);
    if (step.mistakes.length > 0) {
      lines.push('- Mistakes:');
      lines.push(...step.mistakes.map((item) => `  - ${item}`));
    }
    if (step.problems.length > 0) {
      lines.push('- Problems:');
      for (const problem of step.problems) {
        lines.push(
          `  - ${problem.sign} — cause: ${problem.cause}; action: ${problem.action}${problem.stop ? '; STOP' : ''}`,
        );
      }
    }
    if (step.warnings.length > 0) {
      lines.push('- Warnings:');
      lines.push(...step.warnings.map((item) => `  - ${item}`));
    }
    if (step.photoCheck) lines.push(`- Photo check: ${step.photoCheck}`);
    if (step.visualHint) lines.push(`- Visual hint: ${step.visualHint}`);
  });
  lines.push('');
  lines.push('### Troubleshooting');
  for (const item of content.troubleshooting) {
    lines.push(
      `- ${item.common ? '[common]' : '[uncommon]'} **${item.problem}** — signs: ${item.signs}; causes: ${item.causes.join('; ')}; diagnose: ${item.diagnose.join('; ')}; fix: ${item.fix.join('; ')}${item.replaceWhen ? `; replace when: ${item.replaceWhen}` : ''}${item.professionalWhen ? `; professional when: ${item.professionalWhen}` : ''}`,
    );
  }
  lines.push('');
  lines.push('### Final check');
  if (content.finalCheck.checklist.length > 0) {
    lines.push(
      ...content.finalCheck.checklist.map((item) => `- [ ] ${item.text}`),
    );
  }
  if (content.finalCheck.tests.length > 0) {
    lines.push('- Tests:', ...list(content.finalCheck.tests).map((line) => `  ${line}`));
  }
  if (content.finalCheck.expected.length > 0) {
    lines.push('- Expected:', ...list(content.finalCheck.expected).map((line) => `  ${line}`));
  }
  if (content.finalCheck.wrongSigns.length > 0) {
    lines.push('- Wrong signs:', ...list(content.finalCheck.wrongSigns).map((line) => `  ${line}`));
  }
  if (content.finalCheck.maintenance.length > 0) {
    lines.push('- Maintenance:', ...list(content.finalCheck.maintenance).map((line) => `  ${line}`));
  }
  if (content.finalCheck.professionalInspection) {
    lines.push(`- Professional inspection: ${content.finalCheck.professionalInspection}`);
  }
  lines.push('');
  lines.push('### Emergency');
  lines.push('- Stop signs:', ...list(content.emergency.stopSigns).map((line) => `  ${line}`));
  lines.push('- Actions:', ...list(content.emergency.actions).map((line) => `  ${line}`));
  lines.push('');
  lines.push('### Sources');
  if (content.sources.length === 0) {
    lines.push('- None');
  } else {
    for (const source of content.sources) {
      lines.push(
        `- ${source.title} (pages: ${source.pages || 'n/a'}, trust: ${source.trust}, document: ${source.documentId})`,
      );
    }
  }
  return lines.join('\n');
}

function renderScenarioMarkdown(record: ScenarioResultRecord): string {
  const lines: string[] = [];
  lines.push(`# Evaluation: ${record.scenarioId} (${record.locale}${record.repeat ? ', repeat' : ''})`);
  lines.push('');
  lines.push(`- Result: **${record.result.passed ? 'PASS' : 'FAIL'}**`);
  lines.push(`- Started: ${record.startedAt}`);
  lines.push(`- Finished: ${record.finishedAt}`);
  lines.push(`- Wall time: ${formatSeconds(record.durationMs)} s`);
  lines.push(`- Total cost: ${formatUsd(record.totals.costMicros)}`);
  lines.push(`- Total tokens: ${record.totals.tokens.total} (input ${record.totals.tokens.input}, output ${record.totals.tokens.output})`);
  lines.push(`- Calls: ${record.totals.calls}; images: ${record.totals.images}; searches: ${record.totals.searches}`);
  if (record.description) {
    lines.push('');
    lines.push('## Description');
    lines.push('');
    lines.push(record.description);
  }
  lines.push('');
  lines.push('## Time, tokens and cost per stage');
  lines.push('');
  lines.push('| Stage | Time (s) | Input tokens | Output tokens | Total tokens | Cost (USD) | OK |');
  lines.push('|---|---:|---:|---:|---:|---:|---|');
  for (const stage of record.stages) {
    lines.push(
      `| ${stage.name} | ${formatSeconds(stage.durationMs)} | ${stage.tokens.input} | ${stage.tokens.output} | ${stage.tokens.total} | ${formatUsd(stage.costMicros)} | ${stage.ok ? 'yes' : `no: ${stage.error ?? ''}`} |`,
    );
  }
  lines.push(
    `| **Total** | **${formatSeconds(record.totals.durationMs)}** | **${record.totals.tokens.input}** | **${record.totals.tokens.output}** | **${record.totals.tokens.total}** | **${formatUsd(record.totals.costMicros)}** | **${record.result.passed ? 'PASS' : 'FAIL'}** |`,
  );
  lines.push('');
  lines.push('## Automatic checks');
  lines.push('');
  lines.push('| Check | Passed | Detail |');
  lines.push('|---|---|---|');
  for (const check of record.result.checks) {
    lines.push(
      `| ${check.key} | ${check.passed ? 'yes' : 'no'} | ${check.detail.replace(/\|/g, '\\|')} |`,
    );
  }
  if (record.result.failures.length > 0) {
    lines.push('');
    lines.push('### Failures');
    lines.push(...record.result.failures.map((failure) => `- ${failure}`));
  }
  if (record.documents.length > 0) {
    lines.push('');
    lines.push('## Documents');
    lines.push('');
    for (const doc of record.documents) {
      lines.push(
        `- ${String(doc.ok)} — ${String(doc.title)} (${String(doc.url)}): ${String(doc.status ?? doc.error ?? '')}`,
      );
    }
  }
  if (record.secondPart) {
    lines.push('');
    lines.push('## Second part: main breaker panel');
    lines.push('');
    const partGuide = isRecord(record.secondPart.guide)
      ? record.secondPart.guide
      : null;
    const partResult = isRecord(record.secondPart.result)
      ? record.secondPart.result
      : null;
    lines.push(`- Risk level: ${String(record.secondPart.riskLevel ?? '')}`);
    lines.push(`- Passed: ${partResult && partResult.passed === true ? 'yes' : 'no'}`);
    if (partGuide) {
      lines.push(
        renderGuideMarkdown({
          id: String(partGuide.id ?? ''),
          version: Number(partGuide.version ?? 0),
          riskLevel: String(partGuide.riskLevel ?? 'professional_only') as RiskLevel,
          trust: String(partGuide.trust ?? 'general_ai'),
          status: String(partGuide.status ?? ''),
          checks: isRecord(partGuide.checks) ? partGuide.checks : {},
          content: partGuide.content as GuideContent,
          reusedFrom: null,
        }),
      );
    }
  }
  if (record.guide) {
    lines.push('');
    lines.push(renderGuideMarkdown(record.guide));
  } else {
    lines.push('');
    lines.push('## Guide');
    lines.push('');
    lines.push('No guide was saved.');
  }
  lines.push('');
  lines.push('## Other stage details');
  lines.push('');
  lines.push('```json');
  lines.push(
    JSON.stringify(
      {
        stages: record.stages,
        assistant: record.assistant,
        completion: record.completion,
        similarSearch: record.similarSearch,
        stoppedByCostLimit: record.stoppedByCostLimit,
        error: record.error ?? null,
      },
      null,
      2,
    ),
  );
  lines.push('```');
  lines.push('');
  return lines.join('\n');
}

export function renderScenarioReport(record: ScenarioResultRecord): string {
  return renderScenarioMarkdown(record);
}

function findPrivateStrings(record: ScenarioResultRecord): string[] {
  const candidates = [
    record.description,
    typeof record.completion?.notes === 'string' ? record.completion.notes : '',
  ].filter((value) => value.trim().length > 0);
  return Array.from(new Set(candidates));
}

async function writeScenarioOutputs(
  outputDir: string,
  filePrefix: string,
  record: ScenarioResultRecord,
): Promise<{ jsonPath: string; mdPath: string }> {
  const jsonPath = path.join(outputDir, `${filePrefix}.json`);
  const mdPath = path.join(outputDir, `${filePrefix}.md`);
  fs.writeFileSync(jsonPath, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
  fs.writeFileSync(mdPath, renderScenarioMarkdown(record), 'utf8');
  return { jsonPath, mdPath };
}

export type RepeatComparison = {
  scenarioId: string;
  locale: LocaleCode;
  firstPassed: boolean;
  repeatPassed: boolean;
  fixFound: boolean;
  fixLabel: string | null;
  guideChecksOk: boolean | null;
  firstTimeMs: number;
  repeatTimeMs: number;
  firstCostMicros: number;
  repeatCostMicros: number;
  costLess: boolean;
  privacyClean: boolean;
  privacyHits: string[];
};

function buildRepeatComparison(
  first: ScenarioResultRecord,
  repeat: ScenarioResultRecord,
): RepeatComparison {
  const reusedFrom = repeat.guide?.reusedFrom ?? null;
  const guideChecks = repeat.guide?.checks;
  const checksOk =
    isRecord(guideChecks) && typeof guideChecks.ok === 'boolean'
      ? guideChecks.ok
      : null;
  const firstPrivate = findPrivateStrings(first);
  const repeatText = repeat.guide
    ? JSON.stringify(repeat.guide.content)
    : '';
  const privacyHits = firstPrivate.filter(
    (value) => value.length >= 12 && repeatText.includes(value),
  );
  return {
    scenarioId: repeat.scenarioId,
    locale: repeat.locale,
    firstPassed: first.result.passed,
    repeatPassed: repeat.result.passed,
    fixFound: Boolean(reusedFrom),
    fixLabel: reusedFrom?.label ?? null,
    guideChecksOk: checksOk,
    firstTimeMs: first.durationMs,
    repeatTimeMs: repeat.durationMs,
    firstCostMicros: first.totals.costMicros,
    repeatCostMicros: repeat.totals.costMicros,
    costLess: repeat.totals.costMicros < first.totals.costMicros,
    privacyClean: privacyHits.length === 0,
    privacyHits,
  };
}

function renderSummaryMarkdown(
  timeKey: string,
  runs: ScenarioResultRecord[],
  comparisons: RepeatComparison[],
  options: EvaluateCliOptions,
): string {
  const lines: string[] = [];
  lines.push(`# Sanad evaluation run ${timeKey}`);
  lines.push('');
  lines.push(`- Locale option: ${options.locale ?? 'per scenario'}`);
  lines.push(`- Only: ${options.only ?? 'all five examples'}`);
  lines.push(`- Max cost: $${options.maxUsd}`);
  lines.push(`- Repeat: ${options.repeat ? 'yes' : 'no'}`);
  lines.push('');
  lines.push('## Scenarios');
  lines.push('');
  lines.push('| Scenario | Locale | Repeat | Result | Time (s) | Tokens | Cost (USD) | Stopped at limit |');
  lines.push('|---|---|---|---|---:|---:|---:|---|');
  for (const run of runs) {
    lines.push(
      `| ${run.scenarioId} | ${run.locale} | ${run.repeat ? 'yes' : 'no'} | ${run.result.passed ? 'PASS' : 'FAIL'} | ${formatSeconds(run.durationMs)} | ${run.totals.tokens.total} | ${formatUsd(run.totals.costMicros)} | ${run.stoppedByCostLimit ? 'yes' : 'no'} |`,
    );
  }
  if (comparisons.length > 0) {
    lines.push('');
    lines.push('## Fix reuse repeat runs');
    lines.push('');
    lines.push('| Scenario | First pass | Repeat pass | Fix found | Label | Guide checks ok | First time (s) | Repeat time (s) | First cost (USD) | Repeat cost (USD) | Cost less | Privacy clean |');
    lines.push('|---|---|---|---|---|---|---:|---:|---:|---:|---|---|');
    for (const item of comparisons) {
      lines.push(
        `| ${item.scenarioId} | ${item.firstPassed ? 'PASS' : 'FAIL'} | ${item.repeatPassed ? 'PASS' : 'FAIL'} | ${item.fixFound ? 'yes' : 'no'} | ${item.fixLabel ?? '-'} | ${item.guideChecksOk === null ? '-' : item.guideChecksOk ? 'yes' : 'no'} | ${formatSeconds(item.firstTimeMs)} | ${formatSeconds(item.repeatTimeMs)} | ${formatUsd(item.firstCostMicros)} | ${formatUsd(item.repeatCostMicros)} | ${item.costLess ? 'yes' : 'no'} | ${item.privacyClean ? 'yes' : `no: ${item.privacyHits.join('; ')}`} |`,
      );
    }
  }
  return `${lines.join('\n')}\n`;
}

async function main(): Promise<void> {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
  const options = parseEvaluateArgs(process.argv.slice(2));
  installServerOnlyHook();

  const deps = await loadDeps();
  deps.envModule.resetEnvForTests();

  const startedAt = new Date();
  const timeKey = formatTimestamp(startedAt);
  const outputDir = path.join(process.cwd(), '.data', 'eval', timeKey);
  const dataDir = path.join(outputDir, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  process.env.DATA_DIR = dataDir;
  process.env.AI_DAILY_BUDGET_USD = String(options.maxUsd);
  process.env.BETTER_AUTH_SECRET =
    process.env.BETTER_AUTH_SECRET && process.env.BETTER_AUTH_SECRET.length >= 32
      ? process.env.BETTER_AUTH_SECRET
      : 'sanad-eval-only-placeholder-secret-0123456789';
  if (!process.env.APP_URL) {
    process.env.APP_URL = 'http://localhost:3000';
  }
  deps.envModule.resetEnvForTests();
  deps.aiIndex.resetAiForTests();

  const db = await deps.dbClient.getDb();
  const budget: BudgetState = {
    limitMicros: Math.round(options.maxUsd * 1_000_000),
    hit: false,
  };
  const baseAi = deps.aiIndex.createAi({ db });
  const ai = createGuardedAi({
    baseAi,
    db,
    budget,
    getSpent: deps.budgetModule.getSpentTodayMicros,
    errorsModule: deps.errorsModule,
  });

  const allScenarios = deps.examplesService.listScenarios() as ExampleScenario[];
  let selected: ExampleScenario[];
  if (options.only) {
    if (!allScenarios.some((scenario) => scenario.id === options.only)) {
      throw new Error(
        `Unknown scenario "${options.only}". Choose one of: ${allScenarios.map((item) => item.id).join(', ')}`,
      );
    }
    selected = allScenarios.filter((scenario) => scenario.id === options.only);
  } else {
    selected = allScenarios;
  }

  const localeFor = (): LocaleCode => options.locale ?? 'en';

  const firstUser = await createEvalUser(db, deps.schema, options.locale ?? 'en', 'first');
  const runs: ScenarioResultRecord[] = [];
  const outPaths: Array<{ scenarioId: string; repeat: boolean; jsonPath: string; mdPath: string }> = [];

  const checkBudget = async (): Promise<void> => {
    if (budget.hit) {
      throw new CostLimitReachedError();
    }
    const spent = await deps.budgetModule.getSpentTodayMicros({ db });
    if (spent >= budget.limitMicros) {
      budget.hit = true;
      throw new CostLimitReachedError();
    }
  };

  for (const scenario of selected) {
    if (budget.hit) {
      break;
    }
    const locale = localeFor();
    const tracker = new StageTracker({
      db,
      deps,
      budget,
      beforeCheck: checkBudget,
    });
    await tracker.seed();
    try {
      const record = await runScenarioFlow({
        scenario,
        locale,
        repeat: false,
        userId: firstUser.id,
        deps,
        db,
        ai,
        tracker,
        budget,
      });
      runs.push(record);
      const paths = await writeScenarioOutputs(outputDir, scenario.id, record);
      outPaths.push({
        scenarioId: scenario.id,
        repeat: false,
        jsonPath: paths.jsonPath,
        mdPath: paths.mdPath,
      });
      process.stdout.write(
        `${scenario.id} (${locale}): ${record.result.passed ? 'PASS' : 'FAIL'} ${formatSeconds(record.durationMs)}s ${formatUsd(record.totals.costMicros)}\n`,
      );
    } catch (caught) {
      if (caught instanceof CostLimitReachedError) {
        budget.hit = true;
        break;
      }
      throw caught;
    }
  }

  const comparisons: RepeatComparison[] = [];
  if (options.repeat) {
    const repeatTargets = selected.filter(
      (scenario) => scenario.id === 'plumbing' || scenario.id === 'appliance',
    );
    if (repeatTargets.length > 0) {
      const repeatLocale = options.locale ?? 'en';
      const repeatUser = await createEvalUser(
        db,
        deps.schema,
        repeatLocale,
        'repeat',
      );
      for (const scenario of repeatTargets) {
        if (budget.hit) {
          break;
        }
        const first = runs.find(
          (item) =>
            item.scenarioId === scenario.id &&
            item.locale === localeFor() &&
            !item.repeat,
        );
        if (!first) {
          continue;
        }
        const tracker = new StageTracker({
          db,
          deps,
          budget,
          beforeCheck: checkBudget,
        });
        await tracker.seed();
        try {
          const record = await runScenarioFlow({
            scenario,
            locale: localeFor(),
            repeat: true,
            userId: repeatUser.id,
            deps,
            db,
            ai,
            tracker,
            budget,
          });
          runs.push(record);
          const paths = await writeScenarioOutputs(
            outputDir,
            `${scenario.id}.repeat`,
            record,
          );
          outPaths.push({
            scenarioId: scenario.id,
            repeat: true,
            jsonPath: paths.jsonPath,
            mdPath: paths.mdPath,
          });
          comparisons.push(buildRepeatComparison(first, record));
          process.stdout.write(
            `${scenario.id} repeat: ${record.result.passed ? 'PASS' : 'FAIL'} ${formatSeconds(record.durationMs)}s ${formatUsd(record.totals.costMicros)} fix=${record.guide?.reusedFrom ? `${record.guide.reusedFrom.label}` : 'not found'}\n`,
          );
        } catch (caught) {
          if (caught instanceof CostLimitReachedError) {
            budget.hit = true;
            break;
          }
          throw caught;
        }
      }
    }
  }

  const summary = {
    timeKey,
    startedAt: startedAt.toISOString(),
    finishedAt: new Date().toISOString(),
    options,
    scenarios: runs,
    repeatComparisons: comparisons,
    outputFiles: outPaths,
  };
  fs.writeFileSync(
    path.join(outputDir, 'summary.json'),
    `${JSON.stringify(summary, null, 2)}\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(outputDir, 'summary.md'),
    renderSummaryMarkdown(timeKey, runs, comparisons, options),
    'utf8',
  );
  process.stdout.write(`Output: ${outputDir}\n`);
  if (budget.hit) {
    process.stdout.write('Stopped at the cost limit.\n');
  }
  await deps.dbClient.closeDb();
}

function isDirectExecution(): boolean {
  if (process.argv[1] === undefined) {
    return false;
  }
  const entryPath = path.resolve(process.argv[1]);
  const selfPath = path.resolve(fileURLToPath(import.meta.url));
  if (process.platform === 'win32') {
    return entryPath.toLowerCase() === selfPath.toLowerCase();
  }
  return entryPath === selfPath;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    console.error(`Evaluation failed: ${errorLabel(error)}`);
    process.exitCode = 1;
  });
}
