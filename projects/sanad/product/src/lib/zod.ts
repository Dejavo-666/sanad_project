// Shared Zod entry for app code. Zod 4 uses `new Function` to speed up object
// parsing; the browser Content-Security-Policy forbids `unsafe-eval`, so turn
// that JIT off before any client bundle creates a schema.
import { z } from 'zod';

z.config({ jitless: true });

export { z };
export type { ZodType, ZodError } from 'zod';
