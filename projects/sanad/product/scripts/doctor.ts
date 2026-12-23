import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseDoctorArgs,
  runDoctor,
  type DoctorReport,
} from './lib/doctor';
import { readDotEnv } from './lib/env';
import { appendScriptLog, safeErrorMessage } from './lib/script-log';

export function formatDoctorReport(report: DoctorReport): string {
  const counts = {
    OK: report.lines.filter((line) => line.level === 'OK').length,
    Warning: report.lines.filter((line) => line.level === 'Warning').length,
    Problem: report.lines.filter((line) => line.level === 'Problem').length,
  };
  const lines = report.lines.map((line) => `${line.level}: ${line.text}`);
  lines.push(
    `Summary: ${counts.OK} OK, ${counts.Warning} warning(s), ${counts.Problem} problem(s).`,
  );
  return lines.join('\n');
}

export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<number> {
  const args = parseDoctorArgs(argv);
  const report = await runDoctor({ offline: args.offline });
  console.log(formatDoctorReport(report));
  return report.exitCode;
}

function fallbackDataDir(cwd: string): string {
  const fromFile = readDotEnv(cwd).values.DATA_DIR;
  const raw = fromFile || process.env.DATA_DIR || '.data';
  return path.resolve(cwd, raw);
}

function isDirectExecution(): boolean {
  if (process.argv[1] === undefined) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isDirectExecution()) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      const dataDir = fallbackDataDir(process.cwd());
      const logPath = appendScriptLog(dataDir, 'doctor', error);
      console.error(`Doctor failed: ${safeErrorMessage(error)}`);
      if (logPath !== null) {
        console.error(`Details were written to "${logPath}".`);
      }
      process.exitCode = 1;
    },
  );
}
