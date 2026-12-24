import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export function message(
  locale: 'en' | 'ar',
  file: string,
  keyPath: string,
): string {
  let value: unknown = JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, `${file}.json`),
      'utf8',
    ),
  );
  for (const segment of keyPath.split('.')) {
    if (typeof value !== 'object' || value === null) return '';
    value = (value as Record<string, unknown>)[segment];
  }
  return typeof value === 'string' ? value : '';
}

export async function seriousAxeViolations(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  return results.violations
    .filter(
      (violation) =>
        violation.impact === 'serious' || violation.impact === 'critical',
    )
    .map(
      (violation) =>
        `${violation.id}${violation.nodes[0]?.target ? ` @ ${violation.nodes[0].target.join(' ')}` : ''}${violation.nodes[0]?.failureSummary ? ` :: ${violation.nodes[0].failureSummary.replace(/\s+/g, ' ')}` : ''}`,
    );
}

export async function expectLayoutPage(
  page: Page,
  label: string,
): Promise<void> {
  expect(page.url(), label).not.toBe('about:blank');
  const h1Count = await page.locator('h1:visible').count();
  expect(h1Count, `${label}: one h1`).toBe(1);
  const headingIssue = await page.evaluate(() => {
    const headings = Array.from(
      document.querySelectorAll('h1,h2,h3,h4,h5,h6'),
    )
      .filter((heading) => {
        const style = getComputedStyle(heading);
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          heading.getClientRects().length > 0
        );
      })
      .map((heading) => Number(heading.tagName.slice(1)));
    let previous = 0;
    for (const level of headings) {
      if (previous > 0 && level > previous + 1) {
        return `skipped from h${previous} to h${level}`;
      }
      previous = level;
    }
    return null;
  });
  expect(headingIssue, `${label}: heading order`).toBeNull();
  const missingAlt = await page.locator('img:not([alt])').count();
  expect(missingAlt, `${label}: images need alt text`).toBe(0);
  const missingFrameTitle = await page
    .locator('iframe:not([title]), iframe[title=""]')
    .count();
  expect(missingFrameTitle, `${label}: iframes need a title`).toBe(0);
}

export async function expectFocusOutline(
  page: Page,
  label: string,
): Promise<void> {
  const outline = await page.evaluate(() => {
    const active = document.activeElement;
    if (!(active instanceof HTMLElement)) return null;
    const style = getComputedStyle(active);
    return {
      style: style.outlineStyle,
      width: Number.parseFloat(style.outlineWidth) || 0,
      shadow: style.boxShadow,
    };
  });
  expect(outline, `${label}: focused element`).not.toBeNull();
  expect(
    outline!.style !== 'none' &&
      (outline!.width >= 2 || outline!.shadow !== 'none'),
    `${label}: focus is visible`,
  ).toBe(true);
}

export function projectViewport():
  | { width: number; height: number }
  | undefined {
  return test.info().project.use.viewport ?? undefined;
}
