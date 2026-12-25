import type { Page } from '@playwright/test';

const CSP_MESSAGE_PATTERN =
  /content security policy|securitypolicyviolation|refused to (load|execute|evaluate|apply|connect|frame|run|behave)|csp/i;

/** What the browser refused on this page; createHardeningContext collects it. */
export async function cspViolations(page: Page): Promise<unknown[]> {
  return await page.evaluate(() => {
    const store = window as unknown as { __sanadCspViolations?: unknown[] };
    return store.__sanadCspViolations ?? [];
  });
}

/** Collects console and page errors that speak of the content policy. */
export function watchCspConsole(page: Page, issues: string[]): void {
  page.on('console', (message) => {
    const text = message.text();
    if (CSP_MESSAGE_PATTERN.test(text)) {
      issues.push(`${page.url()} console.${message.type()}: ${text}`);
    }
  });
  page.on('pageerror', (error) => {
    if (CSP_MESSAGE_PATTERN.test(error.message)) {
      issues.push(`${page.url()} pageerror: ${error.message}`);
    }
  });
}
