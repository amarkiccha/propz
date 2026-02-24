import { test, expect } from '@playwright/test';
import { dismissToasts } from '../fixtures/helpers';

const BASE = 'https://propz-bengaluru.preview.emergentagent.com';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
    await page.evaluate(() => {
      const badge = document.querySelector('[class*="emergent"], [id*="emergent-badge"]');
      if (badge) (badge as HTMLElement).remove();
    });
  });

  test('homepage loads with hero section', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('hero-section')).toBeVisible();
    await expect(page.getByTestId('hero-search-input')).toBeVisible();
    await expect(page.getByTestId('hero-search-btn')).toBeVisible();
  });

  test('navbar is visible with correct links', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('navbar')).toBeVisible();
    await expect(page.getByTestId('logo-link')).toBeVisible();
    await expect(page.getByTestId('login-btn')).toBeVisible();
  });

  test('featured projects section loads', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('featured-section')).toBeVisible({ timeout: 15000 });
    // Wait for property cards to appear (seeded data)
    await expect(page.locator('[data-testid^="property-card-"]').first()).toBeVisible({ timeout: 15000 });
  });

  test('location badges section is visible', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('locations-section')).toBeVisible({ timeout: 15000 });
    // At least one location badge
    await expect(page.locator('[data-testid^="location-badge-"]').first()).toBeVisible({ timeout: 15000 });
  });

  test('footer is visible', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('footer')).toBeVisible({ timeout: 15000 });
  });

  test('hero search navigates to listings', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('hero-search-input').fill('Whitefield');
    await page.getByTestId('hero-search-btn').click();
    await expect(page).toHaveURL(/\/listings/, { timeout: 10000 });
  });
});

test.describe('Listings Page', () => {
  test('listings page loads with header', async ({ page }) => {
    await page.goto(`${BASE}/listings`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('listings-header')).toBeVisible({ timeout: 10000 });
  });

  test('listings page has search and filters', async ({ page }) => {
    await page.goto(`${BASE}/listings`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('listings-search-input')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('area-filter')).toBeVisible();
    await expect(page.getByTestId('type-filter')).toBeVisible();
    await expect(page.getByTestId('status-filter')).toBeVisible();
  });

  test('listings shows project cards', async ({ page }) => {
    await page.goto(`${BASE}/listings`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid^="property-card-"]').first()).toBeVisible({ timeout: 15000 });
  });

  test('property type filter works', async ({ page }) => {
    await page.goto(`${BASE}/listings/apartment`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('listings-header')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-testid^="property-card-"]').first()).toBeVisible({ timeout: 15000 });
  });
});
