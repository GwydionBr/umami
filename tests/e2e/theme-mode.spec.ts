import { expect, type Page, test } from '@playwright/test';
import { loginPage } from './helpers';

const html = (page: Page) => page.locator('html');

async function chooseMode(page: Page, name: 'Light' | 'Dark' | 'System') {
  await page.goto('/settings/preferences');
  await page.getByRole('button', { name, exact: true }).click();
}

test.describe('System theme', () => {
  test.beforeEach(async ({ page, request }) => {
    // Each test gets a fresh browser context, so nothing is saved yet.
    await loginPage(page, request);
  });

  test('follows the operating system by default and when it changes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/settings/preferences');

    await expect(html(page)).toHaveClass(/\bdark\b/);
    await expect(page.getByRole('button', { name: 'System', exact: true })).toBeVisible();

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html(page)).not.toHaveClass(/\bdark\b/);

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html(page)).toHaveClass(/\bdark\b/);
  });

  test('a fixed choice wins over the operating system and survives reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await chooseMode(page, 'Light');
    await expect(html(page)).toHaveAttribute('data-theme', 'light');

    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'light');

    await chooseMode(page, 'System');
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  });
});
