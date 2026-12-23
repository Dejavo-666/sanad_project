import fs from 'node:fs';
import path from 'node:path';

export function appendScriptLog(
  dataDir: string,
  script: string,
  error: unknown,
): string | null {
  try {
    const logDir = path.join(path.resolve(dataDir), 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    const detail =
      error instanceof Error
        ? (error.stack ?? error.message)
        : String(error);
    const logPath = path.join(logDir, 'scripts.log');
    fs.appendFileSync(
      logPath,
      `[${new Date().toISOString()}] ${script} failed: ${detail}\n`,
      'utf8',
    );
    return logPath;
  } catch (logError) {
    const message =
      logError instanceof Error ? logError.message : String(logError);
    console.error(`Could not write the error log: ${message}`);
    return null;
  }
}

export function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
