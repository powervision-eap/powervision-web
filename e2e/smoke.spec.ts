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
