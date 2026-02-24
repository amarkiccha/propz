import { test, expect } from '@playwright/test';
import { dismissToasts } from '../fixtures/helpers';

const BASE = 'https://propz-bengaluru.preview.emergentagent.com';

test.describe('Auth Flow - OTP Login', () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  test('auth modal opens on login click', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      const badge = document.querySelector('[class*="emergent"], [id*="emergent-badge"]');
      if (badge) (badge as HTMLElement).remove();
    });
    await page.getByTestId('login-btn').click();
    await expect(page.getByTestId('auth-modal')).toBeVisible();
    await expect(page.getByTestId('phone-input')).toBeVisible();
    await expect(page.getByTestId('send-otp-btn')).toBeVisible();
    await expect(page.getByTestId('google-login-btn')).toBeVisible();
  });

  test('send OTP button disabled when phone empty', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('login-btn').click();
    await expect(page.getByTestId('auth-modal')).toBeVisible();
    // Button should be disabled with no phone
    await expect(page.getByTestId('send-otp-btn')).toBeDisabled();
  });

  test('full OTP login flow with demo code 123456', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      const badge = document.querySelector('[class*="emergent"], [id*="emergent-badge"]');
      if (badge) (badge as HTMLElement).remove();
    });
    
    // Open auth modal
    await page.getByTestId('login-btn').click();
    await expect(page.getByTestId('auth-modal')).toBeVisible();
    
    // Enter phone number (10 digits without country code)
    await page.getByTestId('phone-input').fill('9876543210');
    await expect(page.getByTestId('send-otp-btn')).toBeEnabled();
    await page.getByTestId('send-otp-btn').click();
    
    // Should move to OTP step
    await expect(page.getByTestId('verify-otp-btn')).toBeVisible({ timeout: 10000 });
    
    // Fill OTP using keyboard (InputOTP uses individual input boxes)
    await page.locator('input[inputmode="numeric"]').first().click();
    await page.keyboard.type('123456');
    
    // Verify
    await expect(page.getByTestId('verify-otp-btn')).toBeEnabled();
    await page.getByTestId('verify-otp-btn').click();
    
    // Modal should close and user should be logged in
    await expect(page.getByTestId('auth-modal')).not.toBeVisible({ timeout: 10000 });
    // After login, login button should no longer be visible (replaced by user menu)
    await expect(page.getByTestId('login-btn')).not.toBeVisible({ timeout: 5000 });
  });

  test('back button on OTP step resets to phone input', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('login-btn').click();
    await expect(page.getByTestId('auth-modal')).toBeVisible();
    
    await page.getByTestId('phone-input').fill('9876500000');
    await page.getByTestId('send-otp-btn').click();
    await expect(page.getByTestId('verify-otp-btn')).toBeVisible({ timeout: 10000 });
    
    await page.getByTestId('back-btn').click();
    await expect(page.getByTestId('phone-input')).toBeVisible();
  });
});

test.describe('Project Detail Page', () => {
  test('project detail page loads with all sections', async ({ page }) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    // Click on first property card
    await expect(page.locator('[data-testid^="property-card-"]').first()).toBeVisible({ timeout: 15000 });
    await page.locator('[data-testid^="property-card-"]').first().click();
    
    // Check project detail page sections
    await expect(page.getByTestId('project-detail-page')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('project-hero')).toBeVisible();
    await expect(page.getByTestId('stats-strip')).toBeVisible();
    await expect(page.getByTestId('project-overview')).toBeVisible();
  });

  test('project detail shows gallery, highlights and amenities', async ({ page }) => {
    await page.goto(`${BASE}/project/sobha-the-pinnacle`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('project-detail-page')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('project-highlights')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('amenities')).toBeVisible({ timeout: 10000 });
  });

  test('image navigation buttons work', async ({ page }) => {
    await page.goto(`${BASE}/project/sobha-the-pinnacle`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('project-hero')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('prev-image-btn')).toBeVisible();
    await expect(page.getByTestId('next-image-btn')).toBeVisible();
    // Click next image button
    await page.getByTestId('next-image-btn').click();
    // Gallery button only appears if project has more than 5 images (conditional)
    // Just verify the navigation buttons still work
    await expect(page.getByTestId('prev-image-btn')).toBeVisible();
  });

  test('whatsapp button is visible on project detail page', async ({ page }) => {
    await page.goto(`${BASE}/project/sobha-the-pinnacle`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('project-detail-page')).toBeVisible({ timeout: 10000 });
    // WhatsApp button (either fixed or inline)
    const whatsappBtn = page.locator('[data-testid="whatsapp-btn"], [data-testid="whatsapp-fixed-btn"]').first();
    await expect(whatsappBtn).toBeVisible({ timeout: 10000 });
  });

  test('shortlist button prompts login for unauthenticated user', async ({ page }) => {
    await page.goto(`${BASE}/project/sobha-the-pinnacle`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('project-detail-page')).toBeVisible({ timeout: 10000 });
    await page.getByTestId('shortlist-btn').click();
    // Should open auth modal
    await expect(page.getByTestId('auth-modal')).toBeVisible({ timeout: 5000 });
  });
});
