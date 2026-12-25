import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, vi } from 'vitest';

// Each unit-test worker gets its own data folder so a test that opens the
// real PGlite client cannot block another worker with the product folder lock.
const unitDataDir = path.join(
  os.tmpdir(),
  `sanad-unit-${process.pid}-${crypto.randomUUID()}`,
);
process.env.DATA_DIR = unitDataDir;

afterAll(() => {
  fs.rmSync(unitDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
});

vi.mock('next-intl', async () => {
  return await import('./next-intl');
});
