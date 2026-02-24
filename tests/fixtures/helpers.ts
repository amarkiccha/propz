import { Page, expect } from '@playwright/test';

export const BASE_URL = 'https://propz-bengaluru.preview.emergentagent.com';

export async function waitForAppReady(page: Page) {
  await page.waitForLoadState('domcontentloaded');
}

export async function dismissToasts(page: Page) {
  await page.addLocatorHandler(
    page.locator('[data-sonner-toast], .Toastify__toast, [role="status"].toast, .MuiSnackbar-root'),
    async () => {
      const close = page.locator('[data-sonner-toast] [data-close], [data-sonner-toast] button[aria-label="Close"], .Toastify__close-button, .MuiSnackbar-root button');
      await close.first().click({ timeout: 2000 }).catch(() => {});
    },
    { times: 10, noWaitAfter: true }
  );
}

export async function loginWithOTP(page: Page, phone: string = '9876543210') {
  // Open auth modal by clicking login button
  await page.getByTestId('login-btn').click();
  await expect(page.getByTestId('auth-modal')).toBeVisible();

  // Enter phone number
  await page.getByTestId('phone-input').fill(phone);
  await page.getByTestId('send-otp-btn').click();

  // Wait for OTP step
  await expect(page.getByTestId('verify-otp-btn')).toBeVisible();

  // Fill OTP (demo code 123456)
  const otpInput = page.locator('[data-testid="otp-input"] input').first();
  // Use keyboard to fill OTP slots
  await page.locator('input[inputmode="numeric"]').first().click();
  await page.keyboard.type('123456');

  // Verify OTP
  await page.getByTestId('verify-otp-btn').click();
  // Wait for modal to close
  await expect(page.getByTestId('auth-modal')).not.toBeVisible({ timeout: 10000 });
}

export async function adminLogin(page: Page) {
  await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
  await page.getByTestId('admin-email-input').fill('admin@propz.in');
  await page.getByTestId('admin-password-input').fill('Propz@2026');
  await page.getByTestId('admin-login-btn').click();
  await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15000 });
}

export async function checkForErrors(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const errorElements = Array.from(
      document.querySelectorAll('.error, [class*="error"], [id*="error"]')
    );
    return errorElements.map(el => el.textContent || '').filter(Boolean);
  });
}
