/**
 * Second opinion on the guides written by scripts/evaluate.ts.
 *
 *   npx tsx scripts/evaluate-judge.ts [<folder under .data/eval>] [--scripted]
 *
 * The main model reads each finished guide against a strict list (missing
 * step, wrong order, vague instruction, unsafe advice, wrong tool, unnatural
 * Arabic) and returns findings with exact quotes. The findings are hints for a
 * person improving the prompts; they never change a run's pass or fail.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { z } from 'zod';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') {
      return { url: 'data:text/javascript,export {}', shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

export const JUDGE_KINDS = [
  'missing_step',
  'wrong_order',
  'vague_instruction',
  'unsafe_advice',
  'wrong_tool',
  'unnatural_arabic',
] as const;

const judgeSchema = z.object({
  findings: z
    .array(
      z.object({
        kind: z.enum(JUDGE_KINDS),
        severity: z.enum(['minor', 'major', 'critical']),
        quote: z.string().max(600),
        problem: z.string().max(600),
        suggestion: z.string().max(600),
      }),
    )
    .max(30),
  overall: z.string().max(800),
});

type JudgeResult = z.infer<typeof judgeSchema>;

const JUDGE_SYSTEM = [
  'You review a step-by-step repair or build guide written for a beginner.',
  'Report only real problems from this list, and nothing else:',
  '- missing_step: a step a beginner needs is not there (for example making the work safe, a test, putting something back).',
  '- wrong_order: a step depends on something done later.',
  '- vague_instruction: the reader cannot tell exactly what to do, how much, or when to stop.',
  '- unsafe_advice: an instruction could hurt the reader or damage the item.',
  '- wrong_tool: a tool or part that does not fit the job or the item.',
  '- unnatural_arabic: Arabic wording a native speaker would not use (only for Arabic guides).',
  'Copy the exact words from the guide into "quote", so a person can find them.',
  'Do not report style preferences, length, or anything you are not sure about.',
  'Values written as {{check}} or {{fact:...}} are placeholders on purpose; do not report them.',
  'If the guide has no such problems, return an empty findings list.',
].join('\n');

function latestFolder(root: string): string {
  const folders = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const last = folders.at(-1);
  if (!last) {
    throw new Error(`No evaluation results in ${root}. Run scripts/evaluate.ts first.`);
  }
  return path.join(root, last);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const scripted = args.includes('--scripted');
  const folderArg = args.find((arg) => !arg.startsWith('--'));
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
  process.env.DATA_DIR = process.env.EVAL_DATA_DIR ?? '.data/eval-db';
  delete process.env.DATABASE_URL;
  process.env.BETTER_AUTH_SECRET ??= crypto.randomBytes(32).toString('hex');
  process.env.APP_URL ??= 'http://localhost:3000';
  if (scripted) {
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
  } else if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set. Use --scripted for a dry run without AI.');
  }

  const folder = folderArg ?? latestFolder('.data/eval');
  const { createAi, registerScript } = await import('@/server/ai');
  const { closeDb } = await import('@/db/client');
  const { guideContentSchema } = await import('@/modules/guides/types');
  if (scripted) {
    registerScript('eval.judge', () => ({ findings: [], overall: 'Dry run without AI.' }));
  }
  const ai = createAi();

  const summary: string[] = ['# Judge findings', ''];
  const files = fs
    .readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .sort();
  for (const name of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')) as {
      scenario?: string;
      locale?: string;
      guide?: unknown;
    };
    const parsed = guideContentSchema.safeParse(raw.guide);
    if (!parsed.success) {
      summary.push(`- ${name}: no guide to judge`);
      continue;
    }
    const locale = raw.locale === 'ar' ? 'ar' : 'en';
    let result: JudgeResult;
    try {
      result = await ai.generate(
        { userId: null, purpose: 'eval.judge' },
        {
          schema: judgeSchema,
          system: JUDGE_SYSTEM,
          tier: 'main',
          parts: [
            {
              kind: 'text',
              text: `Guide language: ${locale === 'ar' ? 'Arabic' : 'English'}.\nGuide (JSON):\n${JSON.stringify(parsed.data)}`,
            },
          ],
        },
      );
    } catch (error) {
      summary.push(`- ${name}: judge failed (${error instanceof Error ? error.message : String(error)})`);
      continue;
    }
    const lines = [`# Judge: ${raw.scenario ?? name} (${locale})`, '', result.overall, ''];
    for (const finding of result.findings) {
      lines.push(
        `- ${finding.severity.toUpperCase()} ${finding.kind}: "${finding.quote}" — ${finding.problem} Suggestion: ${finding.suggestion}`,
      );
    }
    if (result.findings.length === 0) {
      lines.push('- No findings.');
    }
    fs.writeFileSync(path.join(folder, name.replace(/\.json$/, '.judge.md')), `${lines.join('\n')}\n`);
    const counts = JUDGE_KINDS.map((kind) => [
      kind,
      result.findings.filter((finding) => finding.kind === kind).length,
    ] as const)
      .filter(([, count]) => count > 0)
      .map(([kind, count]) => `${kind} ${count}`)
      .join(', ');
    summary.push(`- ${name}: ${result.findings.length} findings${counts ? ` (${counts})` : ''}`);
    console.log(`${name}: ${result.findings.length} findings`);
  }
  fs.writeFileSync(path.join(folder, 'judge-summary.md'), `${summary.join('\n')}\n`);
  console.log(`Judge results: ${folder}`);
  await closeDb();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exit(1);
});
