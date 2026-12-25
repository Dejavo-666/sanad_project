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

/**
 * Doubles the text size of the open page and lists what a person could then not
 * read: a page that scrolls sideways, and text that its own box cuts off. Tables
 * and drawings that scroll by themselves are allowed.
 */
export async function largeTextProblems(page: Page): Promise<string[]> {
  return await page.evaluate(async () => {
    const root = document.documentElement;
    root.style.fontSize = '200%';
    // Text boxes that grow with their text do so right after the change.
    for (let frame = 0; frame < 3; frame += 1) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    const describe = (element: Element): string => {
      const rect = element.getBoundingClientRect();
      const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
      return `<${element.tagName.toLowerCase()} class="${(element.getAttribute('class') ?? '').slice(0, 90)}"> ${Math.round(rect.left)}..${Math.round(rect.right)} "${text.slice(0, 40)}"`;
    };
    const problems: string[] = [];
    const width = root.clientWidth;
    const all = Array.from(document.querySelectorAll<HTMLElement>('body *'));
    if (root.scrollWidth > width + 1) {
      const insideOwnScroller = (element: Element): boolean => {
        for (
          let parent = element.parentElement;
          parent && parent !== document.body;
          parent = parent.parentElement
        ) {
          if (
            getComputedStyle(parent).overflowX !== 'visible' &&
            parent.getBoundingClientRect().right <= width + 1 &&
            parent.getBoundingClientRect().left >= -1
          ) {
            return true;
          }
        }
        return false;
      };
      const wide = all.filter((element) => {
        const rect = element.getBoundingClientRect();
        return (
          rect.width > 0 &&
          (rect.right > width + 1 || rect.left < -1) &&
          !insideOwnScroller(element)
        );
      });
      problems.push(
        `sideways scrolling ${root.scrollWidth} > ${width}: ${wide.slice(0, 5).map(describe).join(' | ')}`,
      );
    }
    for (const element of all) {
      const hasOwnText = Array.from(element.childNodes).some(
        (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim(),
      );
      if (!hasOwnText || element.getClientRects().length === 0) continue;
      const style = getComputedStyle(element);
      // A label only for screen readers is one pixel wide on purpose.
      if (element.clientWidth <= 1 || element.clientHeight <= 1) continue;
      // A short preview of a text that is shown in full on the page it opens.
      if (!['none', ''].includes(style.webkitLineClamp)) continue;
      const cutsX = style.overflowX === 'hidden' || style.overflowX === 'clip';
      const cutsY = style.overflowY === 'hidden' || style.overflowY === 'clip';
      if (
        (cutsX && element.scrollWidth > element.clientWidth + 1) ||
        (cutsY && element.scrollHeight > element.clientHeight + 4)
      ) {
        problems.push(`text cut off: ${describe(element)}`);
      }
    }
    root.style.fontSize = '';
    return problems;
  });
}
