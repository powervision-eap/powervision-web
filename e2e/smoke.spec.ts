import { test, expect } from '@playwright/test';

/**
 * Smoke tests — verify the most critical user-facing paths load correctly.
 * These run against the full Next.js dev server (or a deployed environment
 * when PLAYWRIGHT_BASE_URL is set).
 *
 * Run locally:  npm run test:e2e
 * Run in CI:    PLAYWRIGHT_BASE_URL=https://... npm run test:e2e
 */
test.describe('Smoke Tests', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/PowerVision/i);
  });

  test('unauthenticated user is redirected to login', async ({ page }) => {
    // DEV_MODE=false is required for this test to pass (middleware enforces auth)
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });
});

/**
 * Sprint 2 authenticated smoke tests.
 * Requires DEV_MODE=true (bypasses OTP) and the dev server to be running.
 * These verify each major Sprint 2 page renders without a crash (no 500 / white screen).
 */
test.describe('Sprint 2 — Authenticated smoke tests', () => {
  test.beforeEach(async ({ page }) => {
    // In DEV_MODE the app auto-authenticates; navigate to dashboard to seed session cookie.
    await page.goto('/dashboard');
    // If the middleware redirected to login (DEV_MODE=false), skip gracefully.
    const url = page.url();
    if (/\/login/.test(url)) {
      test.skip();
    }
  });

  test('accounts listing page renders without crash', async ({ page }) => {
    await page.goto('/dashboard/accounts');
    // Page must not show an unhandled error boundary
    await expect(page.locator('h1, [data-testid="page-header"]')).not.toHaveCount(0);
    // Must not be an error page
    await expect(page.locator('text=Application error')).toHaveCount(0);
  });

  test('service codes settings page renders without crash', async ({ page }) => {
    await page.goto('/dashboard/settings/service-codes');
    await expect(page.locator('h1, [data-testid="page-header"]')).not.toHaveCount(0);
    await expect(page.locator('text=Application error')).toHaveCount(0);
  });

  test('account reports page renders without crash', async ({ page }) => {
    await page.goto('/dashboard/reports/account');
    await expect(page.locator('h1, [data-testid="page-header"]')).not.toHaveCount(0);
    await expect(page.locator('text=Application error')).toHaveCount(0);
  });
});
