import { test, expect } from '@playwright/test';
import { dismissToasts } from '../fixtures/helpers';

const BASE = 'https://propz-bengaluru.preview.emergentagent.com';

async function loginWithOTP(page: any) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const badge = document.querySelector('[class*="emergent"], [id*="emergent-badge"]');
    if (badge) (badge as HTMLElement).remove();
  });
  await page.getByTestId('login-btn').click();
  await expect(page.getByTestId('auth-modal')).toBeVisible();
  await page.getByTestId('phone-input').fill('9876543210');
  await page.getByTestId('send-otp-btn').click();
  await expect(page.getByTestId('verify-otp-btn')).toBeVisible({ timeout: 10000 });
  await page.locator('input[inputmode="numeric"]').first().click();
  await page.keyboard.type('123456');
  await page.getByTestId('verify-otp-btn').click();
  await expect(page.getByTestId('auth-modal')).not.toBeVisible({ timeout: 10000 });
}

test.describe('Golden Path - Propz User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  test('full user journey: browse → login → shortlist → site-visit', async ({ page }) => {
    // Step 1: Browse homepage
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('hero-section')).toBeVisible();
    await expect(page.locator('[data-testid^="property-card-"]').first()).toBeVisible({ timeout: 15000 });

    // Step 2: Navigate to listings
    await page.goto(`${BASE}/listings`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('listings-header')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-testid^="property-card-"]').first()).toBeVisible({ timeout: 15000 });

    // Step 3: View project detail
    await page.goto(`${BASE}/project/sobha-the-pinnacle`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('project-detail-page')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('project-overview')).toBeVisible();
    await expect(page.getByTestId('amenities')).toBeVisible({ timeout: 10000 });

    // Step 4: Login with OTP
    await loginWithOTP(page);

    // Step 5: Add to shortlist from homepage
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid^="shortlist-btn-"]').first()).toBeVisible({ timeout: 15000 });
    await page.locator('[data-testid^="shortlist-btn-"]').first().click({ force: true });

    // Step 6: View shortlist page
    await page.goto(`${BASE}/shortlist`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('shortlist-page')).toBeVisible({ timeout: 10000 });

    // Step 7: Check site visits page
    await page.goto(`${BASE}/site-visits`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('site-visit-page')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('book-visit-btn')).toBeVisible();
  });

  test('admin golden path: login → view analytics → manage projects → view leads', async ({ page }) => {
    // Admin login
    await page.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('admin-email-input').fill('admin@propz.in');
    await page.getByTestId('admin-password-input').fill('Propz@2026');
    await page.getByTestId('admin-login-btn').click();
    await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15000 });

    // View analytics
    await expect(page.locator('text=Total Projects').first()).toBeVisible({ timeout: 10000 });

    // Navigate to projects
    await page.goto(`${BASE}/admin/projects`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('admin-projects-page')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('[data-testid^="edit-project-"]').first()).toBeVisible({ timeout: 15000 });

    // Navigate to leads
    await page.goto(`${BASE}/admin/leads`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('admin-leads-page')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('leads-search')).toBeVisible();
  });
});
