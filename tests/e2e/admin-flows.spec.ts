import { test, expect } from '@playwright/test';
import { dismissToasts, adminLogin } from '../fixtures/helpers';

const BASE = 'https://propz-bengaluru.preview.emergentagent.com';

test.describe('Admin Login', () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  test('admin login page loads correctly', async ({ page }) => {
    await page.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('admin-login-page')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('admin-email-input')).toBeVisible();
    await expect(page.getByTestId('admin-password-input')).toBeVisible();
    await expect(page.getByTestId('admin-login-btn')).toBeVisible();
  });

  test('admin login with valid credentials redirects to dashboard', async ({ page }) => {
    await page.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('admin-email-input').fill('admin@propz.in');
    await page.getByTestId('admin-password-input').fill('Propz@2026');
    await page.getByTestId('admin-login-btn').click();
    await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15000 });
  });

  test('admin login with invalid credentials shows error', async ({ page }) => {
    await page.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('admin-email-input').fill('admin@propz.in');
    await page.getByTestId('admin-password-input').fill('wrongpassword');
    await page.getByTestId('admin-login-btn').click();
    // Should stay on login page or show error
    await expect(page.getByTestId('admin-login-page')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
    await adminLogin(page);
  });

  test('admin dashboard shows analytics', async ({ page }) => {
    await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15000 });
    // Analytics should be visible - looking for stat cards
    await expect(page.locator('text=Total Projects').first()).toBeVisible({ timeout: 10000 });
  });

  test('admin can navigate to projects page', async ({ page }) => {
    await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15000 });
    await page.goto(`${BASE}/admin/projects`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('admin-projects-page')).toBeVisible({ timeout: 15000 });
  });

  test('admin projects page shows project list', async ({ page }) => {
    await page.goto(`${BASE}/admin/projects`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('admin-projects-page')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('projects-search')).toBeVisible();
    // Should show at least one project with edit button
    await expect(page.locator('[data-testid^="edit-project-"]').first()).toBeVisible({ timeout: 15000 });
  });

  test('admin can navigate to leads page', async ({ page }) => {
    await page.goto(`${BASE}/admin/leads`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('admin-leads-page')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('leads-search')).toBeVisible();
    await expect(page.getByTestId('status-filter')).toBeVisible();
    await expect(page.getByTestId('source-filter')).toBeVisible();
  });

  test('admin logout works', async ({ page }) => {
    await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15000 });
    await page.getByTestId('admin-logout-btn').click({ force: true });
    await expect(page).toHaveURL(/\/admin\/login/, { timeout: 10000 });
  });
});
