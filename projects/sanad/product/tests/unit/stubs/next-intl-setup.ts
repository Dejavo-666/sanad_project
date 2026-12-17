import { vi } from 'vitest';

vi.mock('next-intl', async () => {
  return await import('./next-intl');
});
