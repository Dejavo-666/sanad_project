import fs from 'node:fs';
import path from 'node:path';
import { parseEnvContent, type EnvMap } from './start-steps';

export function loadLocalEnv(cwd: string = process.cwd()): void {
  const envPath = path.join(cwd, '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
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
