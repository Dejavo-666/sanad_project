// Pure report building for scripts/evaluate.ts and its unit tests;
// intentionally omits 'server-only'.
import type { EvalCheck } from './evaluate';

export type StageUsage = {
  stage: string;
  ms: number;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  images: number;
  costMicros: number;
  ok: boolean;
  note: string;
};

export type ScenarioReport = {
  scenario: string;
  part: 'main' | 'followUp' | 'repeat';
  locale: 'en' | 'ar';
  startedAt: string;
  status: 'passed' | 'failed' | 'stopped' | 'error';
  stopReason: string | null;
  projectId: string | null;
  riskLevel: string | null;
  identified: string | null;
  guideId: string | null;
  reusedFrom: { fixId: string; label: string } | null;
  similarOwn: number;
  assistantAnswer: string | null;
  stages: StageUsage[];
  totals: { ms: number; inputTokens: number; outputTokens: number; costUsd: number };
  checks: EvalCheck[];
};

export function totalsOf(stages: readonly StageUsage[]): ScenarioReport['totals'] {
  return {
    ms: stages.reduce((sum, stage) => sum + stage.ms, 0),
    inputTokens: stages.reduce((sum, stage) => sum + stage.inputTokens, 0),
    outputTokens: stages.reduce((sum, stage) => sum + stage.outputTokens, 0),
    costUsd: stages.reduce((sum, stage) => sum + stage.costMicros, 0) / 1_000_000,
  };
}

function cell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
}

export function renderScenarioMarkdown(report: ScenarioReport): string {
  const lines: string[] = [];
  lines.push(`# ${report.scenario} (${report.part}, ${report.locale}): ${report.status.toUpperCase()}`);
  lines.push('');
  lines.push(`Started ${report.startedAt}.`);
  if (report.stopReason) {
    lines.push(`Stopped: ${report.stopReason}.`);
  }
  lines.push(`Risk level: ${report.riskLevel ?? 'none'}. Identified: ${report.identified ?? 'none'}.`);
  if (report.reusedFrom) {
    lines.push(`Saved fix reused: ${report.reusedFrom.fixId} (${report.reusedFrom.label}).`);
  } else if (report.part === 'repeat') {
    lines.push('Saved fix reused: no.');
  }
  lines.push('');
  lines.push('| Stage | Time (s) | AI calls | Input tokens | Output tokens | Cost (US$) | Result |');
  lines.push('|---|---:|---:|---:|---:|---:|---|');
  for (const stage of report.stages) {
    lines.push(
      `| ${cell(stage.stage)} | ${(stage.ms / 1000).toFixed(1)} | ${stage.calls} | ${stage.inputTokens} | ${stage.outputTokens} | ${(stage.costMicros / 1_000_000).toFixed(4)} | ${stage.ok ? 'ok' : 'failed'}${stage.note ? `: ${cell(stage.note)}` : ''} |`,
    );
  }
  lines.push(
    `| **Total** | ${(report.totals.ms / 1000).toFixed(1)} | | ${report.totals.inputTokens} | ${report.totals.outputTokens} | ${report.totals.costUsd.toFixed(4)} | |`,
  );
  lines.push('');
  lines.push('## Checks');
  lines.push('');
  for (const check of report.checks) {
    lines.push(`- ${check.passed ? 'PASS' : 'FAIL'} ${check.id}: ${check.detail}`);
  }
  if (report.assistantAnswer) {
    lines.push('');
    lines.push('## Assistant answer');
    lines.push('');
    lines.push(report.assistantAnswer);
  }
  lines.push('');
  return lines.join('\n');
}

export function renderSummaryMarkdown(
  reports: readonly ScenarioReport[],
  repeatComparisons: readonly string[] = [],
): string {
  const lines = ['# Evaluation summary', ''];
  lines.push('| Scenario | Part | Language | Result | Risk | Time (s) | Cost (US$) |');
  lines.push('|---|---|---|---|---|---:|---:|');
  for (const report of reports) {
    lines.push(
      `| ${report.scenario} | ${report.part} | ${report.locale} | ${report.status} | ${report.riskLevel ?? 'none'} | ${(report.totals.ms / 1000).toFixed(0)} | ${report.totals.costUsd.toFixed(3)} |`,
    );
  }
  const total = reports.reduce((sum, report) => sum + report.totals.costUsd, 0);
  lines.push('');
  lines.push(`Total cost: US$${total.toFixed(3)}.`);
  if (repeatComparisons.length > 0) {
    lines.push('');
    lines.push('## Repeat runs');
    lines.push('');
    for (const line of repeatComparisons) {
      lines.push(`- ${line}`);
    }
  }
  lines.push('');
  return lines.join('\n');
}

/** One line comparing a repeat run with the first run of the same scenario. */
export function compareRepeat(first: ScenarioReport, repeat: ScenarioReport): string {
  const fix = repeat.reusedFrom
    ? `saved fix found (${repeat.reusedFrom.label})`
    : 'no saved fix found';
  const checks = repeat.checks.find((check) => check.id === 'guide_checks');
  return (
    `${repeat.scenario}: ${fix}; guide checks ${checks?.passed ? 'passed' : 'did not pass'}; ` +
    `time ${(repeat.totals.ms / 1000).toFixed(0)} s vs ${(first.totals.ms / 1000).toFixed(0)} s; ` +
    `cost US$${repeat.totals.costUsd.toFixed(3)} vs US$${first.totals.costUsd.toFixed(3)}.`
  );
}
