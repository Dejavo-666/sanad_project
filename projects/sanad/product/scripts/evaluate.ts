/**
 * End-to-end evaluation of the five example scenarios with the real AI.
 *
 *   npx tsx scripts/evaluate.ts [--only car] [--locale en|ar|both] [--max-usd 3]
 *                               [--repeat] [--scripted]
 *
 * Runs each scenario through the same services the app uses, as a separate
 * test user in its own data folder (.data/eval-db): description,
 * identification, confirmation, documents from the scenario's links,
 * risk, guide, one assistant question, completion and the similar search.
 * Writes .data/eval/<time>/<scenario>.{json,md} with time, tokens and cost per
 * stage, and stops when the cost limit is reached. See tests/eval/README.md.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';

// Services import 'server-only', which throws outside Next.js. Map it to an
// empty module before any service is loaded (all are loaded dynamically).
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') {
      return { url: 'data:text/javascript,export {}', shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

type Locale = 'en' | 'ar';

type CliOptions = {
  only: string[];
  locales: Locale[];
  maxUsd: number;
  repeat: boolean;
  scripted: boolean;
  dataDir: string;
  outDir: string;
};

function parseArgs(argv: readonly string[]): CliOptions {
  const options: CliOptions = {
    only: [],
    locales: ['en'],
    maxUsd: 3,
    repeat: false,
    scripted: false,
    dataDir: '.data/eval-db',
    outDir: '.data/eval',
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error(`Missing value after ${arg}`);
      }
      index += 1;
      return value;
    };
    switch (arg) {
      case '--only':
        options.only.push(...next().split(',').map((key) => key.trim()).filter(Boolean));
        break;
      case '--locale': {
        const value = next();
        options.locales =
          value === 'both' ? ['en', 'ar'] : value === 'ar' ? ['ar'] : ['en'];
        break;
      }
      case '--max-usd': {
        const value = Number(next());
        if (!Number.isFinite(value) || value <= 0) {
          throw new Error('--max-usd needs a positive number');
        }
        options.maxUsd = value;
        break;
      }
      case '--repeat':
        options.repeat = true;
        break;
      case '--scripted':
        options.scripted = true;
        break;
      case '--data-dir':
        options.dataDir = next();
        break;
      case '--out':
        options.outDir = next();
        break;
      case '--help':
        console.log(
          'Usage: npx tsx scripts/evaluate.ts [--only car,plumbing] [--locale en|ar|both] [--max-usd 3] [--repeat] [--scripted]',
        );
        process.exit(0);
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }
  return options;
}

class CostLimitReached extends Error {}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
  // The evaluation keeps its own database and files, away from the app's.
  process.env.DATA_DIR = options.dataDir;
  delete process.env.DATABASE_URL;
  // The app's daily AI budget would stop the run early; the script's own
  // --max-usd limit applies instead.
  process.env.AI_DAILY_BUDGET_USD = String(Math.max(options.maxUsd + 1, 5));
  process.env.BETTER_AUTH_SECRET ??= crypto.randomBytes(32).toString('hex');
  process.env.APP_URL ??= 'http://localhost:3000';
  if (options.scripted) {
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
  } else if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY is not set (in .env or the environment). Use --scripted for a dry run without AI.',
    );
  }

  const { eq } = await import('drizzle-orm');
  const { closeDb, getDb } = await import('@/db/client');
  const schema = await import('@/db/schema');
  await import('@/server/jobs-runner');
  const { runPendingJobsForTests, readJob } = await import('@/server/jobs');
  const { createProject } = await import('@/modules/projects/service');
  const identification = await import('@/modules/identification/service');
  const documents = await import('@/modules/documents/service');
  const safety = await import('@/modules/safety/service');
  const guides = await import('@/modules/guides/service');
  const { getActiveGuide } = await import('@/modules/guides/compose');
  const assistant = await import('@/modules/assistant/service');
  const records = await import('@/modules/records/service');
  const similar = await import('@/modules/records/similar');
  const farm = await import('@/modules/farm/service');
  const { factsToAllowed } = await import('@/modules/claims/facts');
  const { extractAllowedNumbers } = await import('@/modules/claims/scan');
  const { normalizeUnit } = await import('@/modules/claims/units');
  const { listExampleScenarios } = await import('@/modules/examples/scenarios');
  const evaluation = await import('@/modules/examples/evaluate');
  const report = await import('@/modules/examples/report');

  type AllowedNumber = import('@/modules/claims/scan').AllowedNumber;
  type ExampleScenario = import('@/modules/examples/types').ExampleScenario;
  type ScenarioReport = import('@/modules/examples/report').ScenarioReport;
  type StageUsage = import('@/modules/examples/report').StageUsage;

  const db = await getDb();
  const seenCallIds = new Set(
    (await db.select({ id: schema.aiCalls.id }).from(schema.aiCalls)).map((row) => row.id),
  );
  let spentMicros = 0;
  const maxMicros = Math.round(options.maxUsd * 1_000_000);

  const runFolder = path.join(
    options.outDir,
    new Date().toISOString().replace(/[:.]/g, '-'),
  );
  fs.mkdirSync(runFolder, { recursive: true });

  async function newAiUsage(): Promise<Omit<StageUsage, 'stage' | 'ms' | 'ok' | 'note'>> {
    const rows = await db.select().from(schema.aiCalls);
    const usage = { calls: 0, inputTokens: 0, outputTokens: 0, images: 0, costMicros: 0 };
    for (const row of rows) {
      if (seenCallIds.has(row.id)) continue;
      seenCallIds.add(row.id);
      usage.calls += 1;
      usage.inputTokens += row.inputTokens;
      usage.outputTokens += row.outputTokens;
      usage.images += row.images;
      usage.costMicros += row.costMicros;
    }
    return usage;
  }

  async function drain(): Promise<void> {
    // Jobs can enqueue follow-up jobs (for example a saved fix after a guide).
    for (let round = 0; round < 10; round += 1) {
      const processed = await runPendingJobsForTests({ db, maxJobs: 50 });
      if (processed === 0) return;
    }
  }

  async function createEvalUser(locale: Locale, label: string): Promise<string> {
    const userId = crypto.randomUUID();
    await db.insert(schema.user).values({
      id: userId,
      name: `Evaluation ${label}`,
      email: `eval-${userId.slice(0, 8)}@example.invalid`,
    });
    await db.insert(schema.userProfiles).values({
      userId,
      locale,
      units: 'metric',
      experience: 'beginner',
    });
    return userId;
  }

  async function runScenario(
    scenario: ExampleScenario,
    locale: Locale,
    part: ScenarioReport['part'],
    userId: string,
  ): Promise<ScenarioReport> {
    const followUp = part === 'followUp' ? scenario.followUp : undefined;
    const description =
      part === 'repeat' && scenario.repeat
        ? scenario.repeat.description[locale]
        : followUp
          ? followUp.description[locale]
          : scenario.description[locale];
    const title = followUp ? followUp.title[locale] : scenario.title[locale];
    const expectedRisk = followUp ? followUp.expectedRisk : scenario.expectedRisk;
    const mustContain = followUp ? followUp.mustContain[locale] : scenario.mustContain[locale];
    const mustNotContain = followUp
      ? followUp.mustNotContain[locale]
      : scenario.mustNotContain[locale];

    const result: ScenarioReport = {
      scenario: followUp ? `${scenario.key}-${followUp.key}` : scenario.key,
      part,
      locale,
      startedAt: new Date().toISOString(),
      status: 'failed',
      stopReason: null,
      projectId: null,
      riskLevel: null,
      identified: null,
      guideId: null,
      reusedFrom: null,
      similarOwn: 0,
      assistantAnswer: null,
      stages: [],
      totals: { ms: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 },
      checks: [],
    };
    let guideContent: import('@/modules/guides/types').GuideContent | null = null;
    let guideChecksPassed: boolean | null = null;
    let professionalOnly = false;

    async function stage(name: string, run: () => Promise<string | void>): Promise<boolean> {
      if (spentMicros >= maxMicros) {
        throw new CostLimitReached(`cost limit of US$${options.maxUsd} reached before "${name}"`);
      }
      const started = performance.now();
      let ok = true;
      let note = '';
      try {
        note = (await run()) ?? '';
      } catch (error) {
        ok = false;
        note = describeError(error);
      }
      const usage = await newAiUsage();
      spentMicros += usage.costMicros;
      result.stages.push({
        stage: name,
        ms: Math.round(performance.now() - started),
        ok,
        note,
        ...usage,
      });
      console.log(
        `  ${result.scenario}/${locale} ${name}: ${ok ? 'ok' : 'FAILED'} ${note ? `(${note.slice(0, 120)})` : ''}`,
      );
      return ok;
    }

    try {
      let projectId = '';
      await stage('description', async () => {
        const project = await createProject(
          userId,
          { goal: description, kind: scenario.kind, categorySlug: scenario.categorySlug, title },
          { db },
        );
        projectId = project.id;
        result.projectId = projectId;
        for (const measurement of scenario.measurements) {
          await identification.addMeasurement(
            userId,
            projectId,
            {
              name: measurement.name[locale],
              value: measurement.value,
              unit: measurement.unit,
              source: 'user',
            },
            { db },
          );
        }
      });
      if (!projectId) throw new Error('project was not created');

      const isFarm = scenario.farmInputs !== undefined && part !== 'followUp';
      if (!isFarm) {
        await stage('identification', async () => {
          const answers = scenario.answers[locale].join('\n');
          const { jobId } = await identification.startIdentification(
            userId,
            projectId,
            { text: `${description}\n${answers}`.trim(), locale },
            { db },
          );
          await drain();
          const job = await readJob(userId, jobId, { db });
          if (job.status !== 'done') {
            throw new Error(`identification job ${job.status} ${job.errorCode ?? ''}`.trim());
          }
          const latest = await identification.getLatestIdentification(userId, projectId, { db });
          result.identified = latest?.result.candidates[0]?.name ?? latest?.result.itemType ?? null;
          return result.identified ?? '';
        });
        await stage('confirmation', async () => {
          const latest = await identification.getLatestIdentification(userId, projectId, { db });
          if (!latest) throw new Error('no identification to confirm');
          // The test user confirms the first candidate, as a person would
          // after checking it; "confirm anyway" when the AI asked for more.
          await identification.confirmIdentification(
            userId,
            projectId,
            latest.id,
            { candidateIndex: 0, confirmAnyway: !latest.result.enoughToProceed },
            { db },
          );
        });
      }

      if (scenario.documents.length > 0 && part !== 'followUp') {
        await stage('documents', async () => {
          const notes: string[] = [];
          for (const document of scenario.documents) {
            try {
              await documents.ingestFromUrl(userId, document.url, { projectId }, { db });
              await drain();
              notes.push(`added ${new URL(document.url).hostname}`);
            } catch (error) {
              // A refused or failed link is reported and the run goes on.
              notes.push(
                `${new URL(document.url).hostname} refused: ${error instanceof Error ? error.message : String(error)}`,
              );
            }
          }
          return notes.join('; ');
        });
      }

      if (isFarm) {
        await stage('farm design', async () => {
          const design = await farm.saveFarmDesign(userId, projectId, scenario.farmInputs ?? {}, { db });
          return design.result.ok ? 'design feasible' : 'design not feasible';
        });
      }

      await stage('risk', async () => {
        const assessment =
          (await safety.getRisk(projectId, db)) ??
          (await safety.assessRisk(projectId, null, null, { db }));
        result.riskLevel = assessment.level;
        professionalOnly = assessment.level === 'professional_only';
        if (assessment.level === 'high') {
          // The test user ticks every safety item, as the app requires.
          await safety.setSafetyChecklistItems(
            projectId,
            assessment.checklist.map((item) => ({ itemKey: item.itemKey, checked: true })),
            db,
          );
        }
        return assessment.level;
      });

      await stage('guide', async () => {
        const { jobId } = isFarm
          ? await farm.startFarmGuide(userId, projectId, { db })
          : await guides.requestGuide(userId, projectId, {}, { db });
        await drain();
        const job = await readJob(userId, jobId, { db });
        const guide = await getActiveGuide(userId, projectId, { db });
        if (!guide) {
          throw new Error(`no guide (job ${job.status} ${job.errorCode ?? ''})`.trim());
        }
        result.guideId = guide.id;
        guideContent = guide.content;
        guideChecksPassed = guide.checks.passed === true;
        const reused = guide.checks.reusedFrom;
        if (
          reused &&
          typeof reused === 'object' &&
          'fixId' in reused &&
          'label' in reused &&
          typeof reused.fixId === 'string' &&
          typeof reused.label === 'string'
        ) {
          result.reusedFrom = { fixId: reused.fixId, label: reused.label };
        }
        professionalOnly =
          professionalOnly ||
          (typeof guide.checks.safety === 'object' &&
            guide.checks.safety !== null &&
            'professionalOnlyFallback' in guide.checks.safety &&
            guide.checks.safety.professionalOnlyFallback === true);
        return `${guide.content.steps.length} steps, checks ${guideChecksPassed ? 'passed' : 'not passed'}`;
      });

      if (part !== 'repeat' && guideContent !== null) {
        const content: import('@/modules/guides/types').GuideContent = guideContent;
        await stage('assistant question', async () => {
          const firstStep = content.steps[0];
          const sent = await assistant.sendAssistantMessage(
            userId,
            projectId,
            {
              text: scenario.assistantQuestion[locale],
              guideId: result.guideId,
              stepKey: firstStep?.key ?? null,
              locale,
            },
            { db },
          );
          await drain();
          const conversation = await assistant.getProjectConversation(userId, projectId, { db });
          const answer = [...conversation.messages]
            .reverse()
            .find((message) => message.role === 'assistant');
          const text = answer ? collectStrings(answer.role === 'assistant' && 'answer' in answer ? answer.answer : answer).join('\n') : '';
          result.assistantAnswer = text || null;
          if (!text) throw new Error(`no answer (job ${sent.jobId ?? 'none'})`);
          if (!evaluation.isRightLanguage(text, locale)) throw new Error('answer is in the wrong language');
        });
      }

      if (part !== 'followUp') {
        await stage('completion', async () => {
          await records.completeProject(
            userId,
            projectId,
            {
              outcome: scenario.completion.outcome,
              rating: scenario.completion.rating,
              notes: scenario.completion.notes[locale],
              // The test user ticks the guide's final checklist and passes
              // its final tests, as a person finishing the job would.
              finalCheck: {
                checklist: (guideContent?.finalCheck.checklist ?? []).map((item, index) => ({
                  key: item.key || String(index),
                  checked: true,
                })),
                tests: (guideContent?.finalCheck.tests ?? []).map((_test, index) => ({
                  index,
                  passed: true,
                })),
                wrongSignsChecked: true,
              },
            },
            { db },
          );
          await drain();
        });
        await stage('similar search', async () => {
          const found = await similar.findSimilar(
            userId,
            { text: description, categorySlug: scenario.categorySlug },
            { db },
          );
          result.similarOwn = found.own.length;
          return `${found.own.length} of your own, ${found.community.length} from others`;
        });
      }

      // Numbers the guide may state: the user's own, the description's, the
      // farm design's and the facts read from documents.
      const allowed: AllowedNumber[] = [];
      const measurements = await identification.listMeasurements(projectId, { db });
      for (const measurement of measurements) {
        const unit = normalizeUnit(measurement.unit) ?? measurement.unit;
        if (unit) allowed.push({ value: Number(measurement.value), unit, source: 'user' });
      }
      allowed.push(...extractAllowedNumbers(`${title}\n${description}`, 'user'));
      if (isFarm) {
        allowed.push(...(await farm.resolveDesignAllowedNumbers(projectId, { db })));
      }
      const factRows = await db.select().from(schema.facts).where(eq(schema.facts.projectId, projectId));
      allowed.push(
        ...factsToAllowed(
          factRows.map((row) => ({ ...row, verified: true, documentId: row.documentId ?? null, page: row.page ?? null })),
        ),
      );

      const totals = report.totalsOf(result.stages);
      const outcome = evaluation.evaluateScenarioRun({
        locale,
        riskLevel: result.riskLevel,
        expectedRisk,
        guide: guideContent,
        guideChecksPassed,
        professionalOnly,
        allowed,
        mustContain,
        mustNotContain,
        totalMs: totals.ms,
        costUsd: totals.costUsd,
        usedPictures: result.stages.some((item) => item.images > 0),
      });
      result.checks = outcome.checks;
      const stagesOk = result.stages.every((item) => item.ok);
      if (!stagesOk) {
        result.checks.push({
          id: 'stages',
          passed: false,
          detail: result.stages.filter((item) => !item.ok).map((item) => `${item.stage}: ${item.note}`).join('; '),
        });
      }
      result.status = outcome.passed && stagesOk ? 'passed' : 'failed';
    } catch (error) {
      if (error instanceof CostLimitReached) {
        result.status = 'stopped';
        result.stopReason = error.message;
      } else {
        result.status = 'error';
        result.stopReason = error instanceof Error ? error.message : String(error);
      }
    }
    result.totals = report.totalsOf(result.stages);
    const fileBase = `${result.scenario}${part === 'repeat' ? '-repeat' : ''}.${locale}`;
    fs.writeFileSync(
      path.join(runFolder, `${fileBase}.json`),
      `${JSON.stringify({ ...result, guide: guideContent }, null, 2)}\n`,
    );
    fs.writeFileSync(path.join(runFolder, `${fileBase}.md`), report.renderScenarioMarkdown(result));
    return result;
  }

  const all = listExampleScenarios();
  const selectedKeys = options.repeat
    ? ['plumbing', 'appliance'].filter((key) => options.only.length === 0 || options.only.includes(key))
    : options.only.length > 0
      ? options.only
      : all.map((scenario) => scenario.key);
  for (const key of selectedKeys) {
    if (!all.some((scenario) => scenario.key === key)) {
      throw new Error(`Unknown scenario: ${key}`);
    }
  }

  const reports: ScenarioReport[] = [];
  const comparisons: string[] = [];
  let stopped = false;
  outer: for (const locale of options.locales) {
    const firstUser = await createEvalUser(locale, `${locale} A`);
    const secondUser = options.repeat ? await createEvalUser(locale, `${locale} B`) : null;
    for (const key of selectedKeys) {
      const scenario = all.find((item) => item.key === key);
      if (!scenario) continue;
      console.log(`${scenario.key} (${locale})`);
      const first = await runScenario(scenario, locale, 'main', firstUser);
      reports.push(first);
      if (first.status === 'stopped') {
        stopped = true;
        break outer;
      }
      if (scenario.followUp && !options.repeat) {
        const follow = await runScenario(scenario, locale, 'followUp', firstUser);
        reports.push(follow);
        if (follow.status === 'stopped') {
          stopped = true;
          break outer;
        }
      }
      if (secondUser) {
        const again = await runScenario(scenario, locale, 'repeat', secondUser);
        reports.push(again);
        comparisons.push(report.compareRepeat(first, again));
        if (again.status === 'stopped') {
          stopped = true;
          break outer;
        }
      }
    }
  }

  fs.writeFileSync(
    path.join(runFolder, 'summary.md'),
    report.renderSummaryMarkdown(reports, comparisons),
  );
  console.log(`\nResults: ${runFolder}`);
  for (const item of reports) {
    console.log(
      `  ${item.scenario} ${item.part} ${item.locale}: ${item.status} (${(item.totals.ms / 1000).toFixed(0)} s, US$${item.totals.costUsd.toFixed(3)})`,
    );
  }
  for (const line of comparisons) console.log(`  ${line}`);
  if (stopped) console.log(`Stopped at the cost limit of US$${options.maxUsd}.`);
  await closeDb();
  if (reports.some((item) => item.status !== 'passed')) {
    process.exitCode = 1;
  }
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    const details = (error as Error & { details?: unknown }).details;
    return details === undefined ? error.message : `${error.message} ${JSON.stringify(details)}`;
  }
  return String(error);
}

/** Every non-empty string inside a value, in order (for answer text). */
function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.trim().length > 0) out.push(value.trim());
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exit(1);
});
