import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { vi } from 'vitest';

// Each unit-test worker gets its own data folder so a test that opens the
// real PGlite client cannot block another worker with the product folder lock.
process.env.DATA_DIR = path.join(
  os.tmpdir(),
  `sanad-unit-${process.pid}-${crypto.randomUUID()}`,
);

vi.mock('next-intl', async () => {
  return await import('./next-intl');
});
