import { expect, type Page, test } from '@playwright/test';
import { uuid } from '../../src/lib/crypto';
import { type Auth, authHeaders, deleteWebsite, loginPage, umamiUser } from './helpers';

const STUDIO = { name: 'Studio', color: '#794ac7' };

async function cardRadius(page: Page) {
  const card = page.locator('.dashboard-card').first();
  await expect(card).toBeVisible();
  return card.evaluate(el => getComputedStyle(el).borderTopLeftRadius);
}

function rgb(hex: string) {
  const [r, g, b] = [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16));
  return { r, g, b };
}

async function mapStroke(page: Page) {
  const country = page.locator('path.rsm-geography').first();
  await expect(country).toBeVisible();
  return (await country.getAttribute('stroke')) ?? '';
}

async function chooseTheme(page: Page, palette: string, cardStyle: string) {
  await page.goto('/settings/preferences');
  await page.getByRole('button', { name: palette, exact: true }).click();
  await page.getByRole('button', { name: cardStyle, exact: true }).click();
}

test.describe('Dashboard theme', () => {
  test.describe.configure({ mode: 'serial' });

  let auth: Auth;
  let websiteId: string;

  test.beforeAll(async ({ request }) => {
    const login = await request.post('/api/auth/login', {
      data: { username: umamiUser.username, password: umamiUser.password },
    });
    const { token } = await login.json();
    auth = { token, authorization: `bearer ${token}` };

    websiteId = uuid();
    const response = await request.post('/api/websites', {
      headers: authHeaders(auth),
      data: { id: websiteId, createdBy: umamiUser.id, name: 'Theme Website', domain: 'theme.test' },
    });
    expect(response.status()).toBe(200);
  });

  test.afterAll(async ({ request }) => {
    await deleteWebsite(request, auth, websiteId);
  });

  test.beforeEach(async ({ page, request }) => {
    await loginPage(page, request);
  });

  test('keeps the chosen palette and card style after a reload', async ({ page }) => {
    await chooseTheme(page, STUDIO.name, 'Outline');
    await page.reload();

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-card-style', 'outline');
    await expect
      .poll(() => html.evaluate(el => el.style.getPropertyValue('--dashboard-accent')))
      .toBe(STUDIO.color);
    await expect(page.getByRole('button', { name: STUDIO.name, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('applies each card style to the website metrics', async ({ page }) => {
    const radius = { Gradient: '16px', Outline: '8px', Paper: '20px' };

    for (const [style, expected] of Object.entries(radius)) {
      await chooseTheme(page, STUDIO.name, style);
      await page.goto(`/websites/${websiteId}`);
      await expect.poll(() => cardRadius(page)).toBe(expected);
    }
  });

  test('tints the primary colour with the accent', async ({ page }) => {
    const primary = () =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--zen-primary').trim(),
      );

    await page.goto('/settings/preferences');
    const before = await primary();
    await page.getByRole('button', { name: 'Terracotta', exact: true }).click();
    await expect.poll(primary).not.toBe(before);

    // Every preference has its own Reset button; use the one in the theme section.
    const themeSection = page.locator('fieldset', { hasText: 'Color palette' }).locator('..');
    await themeSection.getByRole('button', { name: 'Reset' }).click();
    await expect.poll(primary).toBe(before);
  });

  test('opens the theme settings from the dashboard header', async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('button', { name: 'Settings' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Color palette')).toBeVisible();
    await dialog.getByRole('button', { name: 'Laguna', exact: true }).click();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('style', /--dashboard-accent:\s*#087d72/);
  });

  test('charts take the accent colour, even when it changes on the open dashboard', async ({
    page,
  }) => {
    await chooseTheme(page, 'Terracotta', 'Gradient');
    await page.goto(`/websites/${websiteId}`);

    await expect.poll(() => mapStroke(page)).toMatch(/^#[0-9a-f]{6}$/);
    const terracotta = rgb(await mapStroke(page));
    expect(terracotta.r).toBeGreaterThan(terracotta.b);
    expect(await mapStroke(page)).not.toBe('#2680eb');

    // The settings dialog lives on /dashboard, so do here what saving an accent does there.
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--dashboard-accent', '#087d72');
      window.dispatchEvent(new Event('umami:appearance'));
    });

    await expect
      .poll(async () => {
        const { r, g } = rgb(await mapStroke(page));
        return g > r;
      })
      .toBe(true);
  });

  test('applies and keeps the chosen grey tone', async ({ page }) => {
    const border = () =>
      page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.color = 'var(--zen-border)';
        document.body.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      });

    await page.goto('/settings/preferences');
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'slate');
    const slate = await border();

    await page.getByRole('button', { name: 'Stone', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'stone');
    await expect.poll(border).not.toBe(slate);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'stone');
    await expect(page.getByRole('button', { name: 'Stone', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  for (const mode of ['light', 'dark'] as const) {
    test(`captures the website page in ${mode} mode`, async ({ page }, testInfo) => {
      await page.addInitScript(value => window.localStorage.setItem('theme', value), mode);
      await chooseTheme(page, STUDIO.name, 'Paper');
      await page.goto(`/websites/${websiteId}`);
      await expect(page.locator('.dashboard-card').first()).toBeVisible();
      await page.waitForLoadState('networkidle');
      await page.screenshot({
        path: testInfo.outputPath(`website-${mode}.png`),
        fullPage: false,
      });
    });
  }
});
