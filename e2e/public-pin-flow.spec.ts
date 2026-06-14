import fs from 'fs';
import path from 'path';
import { expect, test } from '@playwright/test';

const PRE_LOGIN_URL = process.env.SITE_URL ?? 'http://localhost:3000';
const POST_LOGIN_URL = process.env.POST_LOGIN_URL ?? 'http://localhost:5173';
const FIXTURE_IMAGE = path.join(__dirname, 'fixtures', 'test-pin.jpg');

test.describe('public pin flow', () => {
  test('login, search, create pin, and view public SSR page', async ({
    page,
    browser,
  }) => {
    test.skip(
      !process.env.UNSPLASH_ACCESS_KEY,
      'UNSPLASH_ACCESS_KEY is required for search E2E',
    );

    const pinTitle = `E2E Pin ${Date.now()}`;
    let createdPinId = '';

    await page.route('**/api/pins', async (route) => {
      if (route.request().method() === 'POST') {
        const response = await route.fetch();
        const body = await response.json();
        createdPinId = body.id;
        await route.fulfill({ response });
        return;
      }
      await route.continue();
    });

    await page.goto(PRE_LOGIN_URL);
    await page.getByLabel('Email').fill('demo@pins.com');
    await page.getByLabel('Password').fill('demo123');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.waitForURL(`${POST_LOGIN_URL}/search`);

    const searchInput = page.getByRole('combobox', { name: 'Search pins' });
    await searchInput.fill('nature');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(
      page.locator('article[aria-label^="View pin:"]').first(),
    ).toBeVisible({ timeout: 30_000 });

    await page.goto(`${POST_LOGIN_URL}/create`);

    const fileInput = page.locator('#create-pin-file-input');
    await fileInput.setInputFiles(FIXTURE_IMAGE);

    await page.getByPlaceholder('Add a title').fill(pinTitle);
    await page.getByPlaceholder('Add a detailed description').fill(
      'Created by Playwright E2E test',
    );
    await page.getByRole('button', { name: 'Publish' }).click();

    await page.waitForURL(`${POST_LOGIN_URL}/search`, { timeout: 30_000 });
    expect(createdPinId).toBeTruthy();

    const publicContext = await browser.newContext();
    const publicPage = await publicContext.newPage();

    await publicPage.goto(`${PRE_LOGIN_URL}/public/pin/${createdPinId}`);

    await expect(publicPage.getByRole('heading', { level: 1 })).toContainText(
      pinTitle,
    );

    const ogTitle = await publicPage
      .locator('meta[property="og:title"]')
      .getAttribute('content');
    expect(ogTitle).toContain(pinTitle);

    const jsonLd = await publicPage
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(jsonLd).toContain('ImageObject');

    const sitemap = await publicPage.request.get(`${PRE_LOGIN_URL}/sitemap.xml`);
    expect(sitemap.ok()).toBeTruthy();
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain(`/public/pin/${createdPinId}`);

    await publicContext.close();
  });

  test('user-created pin in search opens public SEO URL', async ({ page }) => {
    test.skip(
      !process.env.UNSPLASH_ACCESS_KEY,
      'UNSPLASH_ACCESS_KEY is required for search E2E',
    );

    const pinTitle = `SEO Link Pin ${Date.now()}`;

    await page.goto(PRE_LOGIN_URL);
    await page.getByLabel('Email').fill('demo@pins.com');
    await page.getByLabel('Password').fill('demo123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL(`${POST_LOGIN_URL}/search`);

    await page.goto(`${POST_LOGIN_URL}/create`);
    await page.locator('#create-pin-file-input').setInputFiles(FIXTURE_IMAGE);
    await page.getByPlaceholder('Add a title').fill(pinTitle);
    await page.getByPlaceholder('Add a detailed description').fill('SEO link test');
    await page.getByRole('button', { name: 'Publish' }).click();
    await page.waitForURL(`${POST_LOGIN_URL}/search`);

    const searchInput = page.getByRole('combobox', { name: 'Search pins' });
    await searchInput.fill(pinTitle);
    await page.getByRole('button', { name: 'Search' }).click();

    const userPin = page
      .locator(`article[aria-label="View pin: ${pinTitle}"]`)
      .first();
    await expect(userPin).toBeVisible({ timeout: 15_000 });

    await userPin.click();

    await expect(page).toHaveURL(
      new RegExp(`${PRE_LOGIN_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/public/pin/`),
      { timeout: 15_000 },
    );
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      pinTitle,
    );
  });
});

test.beforeAll(() => {
  if (!fs.existsSync(FIXTURE_IMAGE)) {
    throw new Error(`Missing E2E fixture image at ${FIXTURE_IMAGE}`);
  }
});
