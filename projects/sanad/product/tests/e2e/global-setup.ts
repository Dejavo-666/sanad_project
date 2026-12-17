import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.join(process.cwd(), '.data-e2e');
fs.rmSync(dataDir, { recursive: true, force: true });
