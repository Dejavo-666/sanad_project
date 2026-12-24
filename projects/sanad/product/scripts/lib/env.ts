import fs from 'node:fs';
import path from 'node:path';
import { parseEnvContent, type EnvMap } from './start-steps';

export function loadLocalEnv(cwd: string = process.cwd()): void {
  const envPath = path.join(cwd, '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

/**
 * The data folder for the error log when the settings themselves cannot be read.
 * A setting of the process wins over .env, as it does in the app.
 */
export function fallbackDataDir(cwd: string = process.cwd()): string {
  const fromProcess = process.env.DATA_DIR?.trim();
  const raw = fromProcess || readDotEnv(cwd).values.DATA_DIR?.trim() || '.data';
  return path.resolve(cwd, raw);
}

export type DotEnvFile = {
  exists: boolean;
  content: string;
  values: EnvMap;
};

export function readDotEnv(cwd: string = process.cwd()): DotEnvFile {
  const envPath = path.join(cwd, '.env');
  if (!fs.existsSync(envPath)) {
    return { exists: false, content: '', values: {} };
  }
  const content = fs.readFileSync(envPath, 'utf8');
  return { exists: true, content, values: parseEnvContent(content) };
}
