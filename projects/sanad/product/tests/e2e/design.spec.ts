import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const LOCALES = ['en', 'ar'] as const;

for (const locale of LOCALES) {
  test.describe(`design page (${locale})`, () => {
    test('has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons', async ({
      page,
    }) => {
      await page.goto(`/${locale}/design`);

      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(
        page.getByText(
          locale === 'ar'
            ? 'إجابات تجريبية: الذكاء الاصطناعي غير متصل'
            : 'Test answers: the AI is not connected',
        ),
      ).toBeVisible();

      const richTextCard = page.getByTestId('design-richtext');
      await expect(richTextCard).toContainText('<script>alert(1)</script>');
      await expect(richTextCard).not.toContainText('richTextSample');
      await expect(richTextCard).toContainText('2.5 Nm');
      await expect(richTextCard.locator('script')).toHaveCount(0);
      await expect(richTextCard.locator('p')).toHaveCount(1);
      await expect(richTextCard.locator('li')).toHaveCount(3);
      await expect(richTextCard.locator('strong')).toHaveCount(2);

      const axeResults = await new AxeBuilder({ page }).analyze();
      const blockingViolations = axeResults.violations.filter(
        (violation) =>
          violation.impact === 'serious' || violation.impact === 'critical',
      );
      expect(blockingViolations).toEqual([]);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

      const buttons = page.locator('button:visible');
      const count = await buttons.count();
      expect(count).toBeGreaterThan(0);

      for (let i = 0; i < count; i += 1) {
        const button = buttons.nth(i);
        const box = await button.boundingBox();
        expect(box, `Visible button #${i} should have a bounding box`).not.toBeNull();
        expect(
          box!.height,
          `Visible button #${i} should be at least 44px high`,
        ).toBeGreaterThanOrEqual(44);
      }
    });

    test('dialog traps focus, closes with Escape, and returns focus to opener', async ({
      page,
    }) => {
      await page.goto(`/${locale}/design`);

      const opener = page.getByTestId('design-open-dialog');
      await opener.scrollIntoViewIfNeeded();
      await opener.focus();
      await opener.click();

      const dialog = page.locator('dialog[open]');
      await expect(dialog).toBeVisible();

      for (let i = 0; i < 8; i += 1) {
        const insideBefore = await page.evaluate(() => {
          const openDialog = document.querySelector('dialog[open]');
          return Boolean(
            openDialog && openDialog.contains(document.activeElement),
          );
        });
        expect(insideBefore).toBe(true);
        await page.keyboard.press('Tab');
      }

      await page.keyboard.press('Shift+Tab');
      const insideAfterShiftTab = await page.evaluate(() => {
        const openDialog = document.querySelector('dialog[open]');
        return Boolean(
          openDialog && openDialog.contains(document.activeElement),
        );
      });
      expect(insideAfterShiftTab).toBe(true);

      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);

      await expect(opener).toBeFocused();
    });

    test('tabs respond to arrow keys in the active reading direction', async ({
      page,
    }) => {
      await page.goto(`/${locale}/design`);

      const tabsContainer = page.getByTestId('design-tabs');
      const tabs = tabsContainer.getByRole('tab');
      const firstTab = tabs.nth(0);
      const secondTab = tabs.nth(1);
      const thirdTab = tabs.nth(2);

      await firstTab.scrollIntoViewIfNeeded();
      await firstTab.focus();
      await expect(firstTab).toHaveAttribute('aria-selected', 'true');

      const forwardKey = locale === 'ar' ? 'ArrowLeft' : 'ArrowRight';
      const backwardKey = locale === 'ar' ? 'ArrowRight' : 'ArrowLeft';

      await page.keyboard.press(forwardKey);
      await expect(secondTab).toHaveAttribute('aria-selected', 'true');
      await expect(secondTab).toBeFocused();

      await page.keyboard.press(backwardKey);
      await expect(firstTab).toHaveAttribute('aria-selected', 'true');
      await expect(firstTab).toBeFocused();

      await page.keyboard.press(backwardKey);
      await expect(thirdTab).toHaveAttribute('aria-selected', 'true');
      await expect(thirdTab).toBeFocused();

      await page.keyboard.press('Tab');
      const activePanel = tabsContainer.locator(
        '[role="tabpanel"]:not([hidden])',
      );
      await expect(activePanel).toBeFocused();
      const outline = await activePanel.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return { style: style.outlineStyle, width: style.outlineWidth };
      });
      expect(outline.style).toBe('solid');
      expect(outline.width).toBe('3px');
    });
  });
}

test('language switch preserves query string ?a=1', async ({ page }) => {
  await page.goto('/en/design?a=1');
  await expect(page).toHaveURL(/\/en\/design\?a=1$/);

  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page).toHaveURL(/\/ar\/design\?a=1$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/design\?a=1$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('favicon icon.svg loads with svg content type', async ({ page, request }) => {
  await page.goto('/en/design');

  const iconHref = await page
    .locator('link[rel="icon"]')
    .first()
    .getAttribute('href');
  expect(iconHref).toBeTruthy();

  const response = await request.get(iconHref!);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/svg+xml');
});
