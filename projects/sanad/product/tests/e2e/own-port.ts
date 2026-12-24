/**
 * Two test files run side by side (playwright.config.ts). Each worker gets its
 * own range of ports, so that two tests never start a server on the same one.
 */
export function ownPort(port: number): number {
  return port + 20 * Number(process.env.TEST_PARALLEL_INDEX ?? '0');
}
